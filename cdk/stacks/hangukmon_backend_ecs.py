import os
from dotenv import load_dotenv

load_dotenv()

from aws_cdk import (
    App, Duration,
    Stack, SecretValue,
    aws_secretsmanager as secretsmanager,
    aws_ec2 as ec2,
    aws_sqs as sqs,
    aws_iam as iam,
    aws_ecr as ecr,
    aws_ecs as ecs,
    aws_events as events,
    aws_events_targets as targets,
    aws_codebuild as codebuild,
    aws_codepipeline as codepipeline,
    aws_cloudwatch as cloudwatch,
    aws_cloudwatch_actions as cloudwatch_actions,
    aws_codepipeline_actions as codepipeline_actions,
    aws_sns as sns,
    aws_logs as logs,
    aws_dynamodb as dynamodb,
    aws_elasticloadbalancingv2 as elbv2,
    aws_codedeploy as codedeploy,
    aws_autoscaling as autoscaling,
    aws_certificatemanager as acm,
    aws_route53 as route53,
    aws_route53_targets as targets,
    aws_s3 as s3
)
import aws_cdk as cdk


class HangukmonBackendEcsFargate(Stack):

    def __init__(self, scope: App, construct_id: str, environment: str, **kwargs) -> None:
        super().__init__(scope, construct_id, **kwargs)
        #get default vpc
        vpc = ec2.Vpc.from_lookup(self, 'VPC', vpc_name="mufin-vpc")
        # create prefix
        prefix = f'hangukmon-backend-{environment}'

        # create cluster
             
        self.cluster = ecs.Cluster.from_cluster_attributes(self, prefix, cluster_name="MOP-CLUSTER", vpc=vpc)
        repository = f"hangukmon-backend-{environment}"
        
        self.ecr_repository = ecr.Repository.from_repository_name(self, f'{prefix}-ecr', repository_name=repository)

        self.execution_role = None
        self.task_role = None
        self.service, self.log_group = self.create_ecs_service(vpc, prefix, self.ecr_repository.repository_uri, environment)
        self.alb, self.https_listener, self.target, self.target_1 = self.create_alb(self.service, vpc, prefix, environment)
        self.deployment_group= self.create_code_deploy_deployment_group(self.service, self.alb, self.https_listener, self.target, self.target_1, prefix)


    # create ecs service
    def create_ecs_service(self, vpc: ec2.Vpc, prefix: str, repository_uri: str, environment: str):

        # Createsecurity group
        security_group = ec2.SecurityGroup(self, f'{prefix}-sg', vpc=vpc, allow_all_outbound=True, security_group_name=f'{prefix}-sg')
        security_group.add_ingress_rule(ec2.Peer.ipv4('0.0.0.0/0'), ec2.Port.tcp(80), "Web Port")
        security_group.add_ingress_rule(ec2.Peer.ipv4('0.0.0.0/0'), ec2.Port.tcp(443), "Web Port")
        security_group.add_ingress_rule(ec2.Peer.ipv4('0.0.0.0/0'), ec2.Port.tcp(4000), "Backend Port")


        s3_policy = self.create_s3_policy(environment)
        ses_policy = self.create_ses_policy()
        sns_policy = self.create_sns_policy(environment)

        ecr_access_policy = self.create_ecr_access_policy()

        secret = self.create_secret(environment, prefix)

        
        # Create a task execution role for the Fargate tasks
        self.execution_role = iam.Role(self, f'{prefix}-FargateExecutionRole',
                                               assumed_by=iam.ServicePrincipal("ecs-tasks.amazonaws.com"),
                                               managed_policies=[
                                                   iam.ManagedPolicy.from_aws_managed_policy_name(
                                                       "service-role/AmazonECSTaskExecutionRolePolicy"),
                                               ]
                                               )
        #Create a task role 
        self.task_role = iam.Role(
            self, f'{prefix}-fargate-task-role',
            assumed_by=iam.ServicePrincipal('ecs-tasks.amazonaws.com'),
        )
        
        # bucket = s3.Bucket.from_bucket_name(self, "bucket", bucket_name=os.environ.get('BUCKET_NAME'))
        # bucket.grant_read_write(self.task_role)

        self.task_role.attach_inline_policy(s3_policy)
        self.task_role.attach_inline_policy(ecr_access_policy)
        self.task_role.attach_inline_policy(ses_policy)
        self.task_role.attach_inline_policy(sns_policy) 
        secret.grant_read(self.task_role)


        # Create a Fargate service task definition
        fargate_task_definition = ecs.FargateTaskDefinition(self, f'{prefix}-task-definition',
                                                                    memory_limit_mib=4096,
                                                                    cpu=2048,
                                                                    execution_role=self.execution_role,
                                                                    task_role=self.task_role,
                                                                    )
        
        # create log group
        log_group = logs.LogGroup(
                            self,
                            "hangukmon-ecs-log-group", 
                            log_group_name=f"/aws/hangukmon-ecs-{environment}", 
                            retention=logs.RetentionDays.INFINITE,
            )
        
        # Add a container to the task definition
        fargate_task_definition.add_container(prefix,
                                            #   image=ecs.ContainerImage.from_asset(directory="../"),
                                            image=ecs.ContainerImage.from_registry(
                                                f'{repository_uri}:d394e5b3746be7357f04591430d02f2e378d1a22'),
                                                    environment={ 
                                                      'DB_TABLE_ENV': f'{environment}-hangukmon'  
                                                    },
                                                    health_check=ecs.HealthCheck(
                                                        command=[
                                                            "CMD-SHELL", "curl -f http://localhost:4000/docs#/ || exit 1"
                                                        ],
                                                        interval=Duration.seconds(
                                                      30),
                                                        timeout=Duration.seconds(5)
                                                    ),
                                              port_mappings=[ecs.PortMapping(container_port=4000)],
                                              logging=ecs.AwsLogDriver(stream_prefix=prefix, log_group=log_group, mode=ecs.AwsLogDriverMode.NON_BLOCKING),
                                              memory_reservation_mib=4096,
                                              cpu=2048
                                              )
        
        # Create an ECS service
        fargate_service = ecs.FargateService(
            self, "Service",
            service_name=f"{prefix}",
            cluster=self.cluster,
            security_groups=[security_group],
            task_definition=fargate_task_definition,
            propagate_tags=ecs.PropagatedTagSource.TASK_DEFINITION,
            desired_count=1,
            health_check_grace_period=Duration.seconds(300),
            deployment_controller=ecs.DeploymentController(type=ecs.DeploymentControllerType.CODE_DEPLOY),
            vpc_subnets=ec2.SubnetSelection(availability_zones=["ap-northeast-2a"]),
            # assign_public_ip=True
        )

         # Setup auto scaling
        scalable_target = fargate_service.auto_scale_task_count(
            min_capacity=1,
            max_capacity=6
        )
        scalable_target.scale_on_cpu_utilization("CpuScaling",
            policy_name=f"{prefix}-scaling-policy",
            target_utilization_percent=50,
            scale_in_cooldown=Duration.seconds(60),
            scale_out_cooldown=Duration.seconds(60), 
            disable_scale_in=False, 
        )

        return fargate_service, log_group

    # Create alb function
    def create_alb(self, service: cdk.aws_ecs.FargateService, vpc: ec2.Vpc, prefix: str, environment: str):
        # create an alb
        certificate_arn = f'arn:aws:acm:{self.region}:{self.account}:certificate/b3dd04fb-9558-4678-b160-9e129ae704c0'
        certificate = acm.Certificate.from_certificate_arn(
            self, "cert", certificate_arn=certificate_arn)
        alb = None
        
        https_listener = None
        https_listener_1 = None
        target = None
        target_1 = None
        port=int(os.getenv("PORT"))
        priority=int(os.getenv("PRIORITY"))
        print(priority)
        host_header=str(os.getenv("HOST_HEADER"))
        # define healthcheck
        health_check = elbv2.HealthCheck(
            path="/docs#/",
            port="traffic-port",
            interval=Duration.seconds(10),
            timeout=Duration.seconds(5),
            healthy_threshold_count=3,
            unhealthy_threshold_count=3,
            healthy_http_codes="200"
        )

        alb = elbv2.ApplicationLoadBalancer.from_lookup(self, "ALB", load_balancer_arn=f"arn:aws:elasticloadbalancing:{self.region}:{self.account}:loadbalancer/app/mufin-custom-common-utils/ae2c2423d124e90e")
        https_listener =  elbv2.ApplicationListener.from_lookup(self, "ALBListener",
            listener_arn=f"arn:aws:elasticloadbalancing:{self.region}:{self.account}:listener/app/mufin-custom-common-utils/ae2c2423d124e90e/664a8b0782c13d79"
        )
        https_listener_1 = alb.add_listener(
            "HttpsListener_1", port=port, protocol=elbv2.ApplicationProtocol.HTTPS, certificates=[certificate])
        
        

        target = elbv2.ApplicationTargetGroup(self, "taerget-group",
                                                    port=4000,
                                                    protocol=elbv2.ApplicationProtocol.HTTP,
                                                    targets=[service],
                                                    target_group_name=f'{prefix}-tg',
                                                    health_check=health_check,
                                                    vpc=vpc,
                                                    target_type=elbv2.TargetType.IP,
                                                    protocol_version=elbv2.ApplicationProtocolVersion.HTTP1,
                                                    )

        application_listener_rule = elbv2.ApplicationListenerRule(
            self, "MyApplicationListenerRule",
            listener=https_listener,
            priority=priority,
            conditions=[
                elbv2.ListenerCondition.host_headers([host_header])
            ],
            action=elbv2.ListenerAction.forward(
                target_groups=[target]
            )
        )

        target_1 = https_listener_1.add_targets(
                "ECS-target-1", 
                port=4000, 
                target_group_name=f'{prefix}-tg-1',
                protocol=elbv2.ApplicationProtocol.HTTP, 
                targets=[service],
                health_check=health_check,
                load_balancing_algorithm_type=elbv2.TargetGroupLoadBalancingAlgorithmType.ROUND_ROBIN
                )

        hosted_zone = route53.HostedZone.from_hosted_zone_attributes(
            self, "HostedZone", hosted_zone_id='Z09574101Q9MFG2ELWB0O', zone_name='hangukmun.com')

        route53.ARecord(self, f"{prefix}-record",
                        zone=hosted_zone,
                        target=route53.RecordTarget.from_alias(
                            targets.LoadBalancerTarget(alb)),
                        record_name=f'{host_header}'
                        )


        return alb, https_listener, target, target_1
    
    
    # Create code deployment group
    def create_code_deploy_deployment_group(self, service: cdk.aws_ecs.FargateService, alb: elbv2.ApplicationLoadBalancer, listener: elbv2.ApplicationListener, targetgroup: elbv2.ApplicationTargetGroup, targetgroup_1: elbv2.ApplicationTargetGroup, prefix: str):
                
        deployment_application = codedeploy.EcsApplication(self, "my-application-1", application_name=prefix)
        deployment_group = codedeploy.EcsDeploymentGroup(self, "BlueGreenDG-1",
            service=service,
            application=deployment_application,
            blue_green_deployment_config=codedeploy.EcsBlueGreenDeploymentConfig(
                blue_target_group=targetgroup,
                green_target_group=targetgroup_1,
                listener=listener,
            )
        )

        return deployment_group

   
    # Create ecr access policy
    def create_ecr_access_policy(self):
            
            return iam.Policy(self, "Ecr Access policy", 
                            statements=[
                                iam.PolicyStatement.from_json(
                                    {
                                        "Action": [
                                            "ecr:BatchCheckLayerAvailability",
                                                "ecr:BatchGetImage",
                                                "ecr:GetAuthorizationToken",
                                                "ecr:GetDownloadUrlForLayer",
                                                "ecr:GetRepositoryPolicy"                                      ],
                                        "Resource": [
                                            "*"
                                        ]
                                    }
                                )
                            ]
                            )

    # Create ses access policy
    # Ses policy function
    def create_ses_policy(self):
        return iam.Policy(self, 'SESPolicy',
                                statements=[
                                    iam.PolicyStatement.from_json(
                                            {
                                            "Action": [
                                                 "ses:SendEmail",
                                            ],
                                            "Resource": [
                                                "*"
                                            ],
                                            "Effect": "Allow",
                                            "Sid": "AllowSESAccess"
                                            }
                                    )
                                ]
                            )

    #Sns policy function
    def create_sns_policy(self, environment: str):
        return iam.Policy(self, 'SNSPolicy',
                                statements=[
                                    iam.PolicyStatement.from_json(
                                            {
                                            "Action": [
                                                 "sns:Publish",
                                            ],
                                            "Resource": [
                                                "*"
                                            ],
                                            "Effect": "Allow",
                                            "Sid": "AllowSNSAccess"
                                            }
                                    )
                                ]
                            )
    
    def create_secret(self, environmet: str, prefix: str):
        # Define a dummy placeholder secret
        secret_content = {
            "DB_HOST": "test",
            "DB_PORT": "5432"
        }

        # Create the secret
        secret = secretsmanager.Secret(
            self, f"secret-{environmet}",
            secret_name=prefix,
            description=f"Secrets for hangukmon backend {environmet}",
            secret_object_value={
                    "username": SecretValue.unsafe_plain_text("test"),
                    "database": SecretValue.unsafe_plain_text("value")
                }        
            )

        return secret

    # S3 policy function
    def create_s3_policy(self, environment: str):
        return iam.Policy(self, 'S3Policy',
                                statements=[
                                    iam.PolicyStatement.from_json(
                                            {
                                            "Action": [
                                                "s3:AbortMultipartUpload",
                                                "s3:CreateMultipartUpload",
                                                "s3:DeleteObject",
                                                "s3:GetObject",
                                                "s3:ListBucketMultipartUploads",
                                                "s3:ListMultipartUploadParts",
                                                "s3:PutObject",
                                                "s3:PutObjectAcl",
                                                "s3:PutObjectVersionAcl"
                                            ],
                                            "Resource": [
                                                f"arn:aws:s3:::{environment}-hangukmon-static-content",
                                                f"arn:aws:s3:::{environment}-hangukmon-static-content/*"
                                            ],
                                            "Effect": "Allow",
                                            "Sid": "AllowUpLoadS3"
                                            }
                                    )]
                                )
    