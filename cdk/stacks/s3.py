from aws_cdk import (
    # Duration,
    aws_s3 as s3,
    aws_iam as iam,
    Stack,
    # aws_sqs as sqs,
)
from constructs import Construct

class S3Stack(Stack):

    def __init__(self, scope: Construct, construct_id: str, environment: str, **kwargs) -> None:
        super().__init__(scope, construct_id, **kwargs)
        
        if environment == "prd":
            url = "https://hangukmun.com"
        else:
            url = f"https://{environment}.hangukmun.com"  


        cors = [
                    {
                        "allowedHeaders": [
                            "*"
                        ],
                        "allowedMethods": [
                            s3.HttpMethods.GET,
                        ],
                        "allowedOrigins": [
                            f"{url}"
                        ],
                        "exposeHeaders": []
                    },
            ]

        hangukmon_bucket = s3.Bucket(self, 'hangukmon',
                           bucket_name=f'{environment}-hangukmon-static-content',
                           versioned=True,
                           cors=cors,
                           access_control=s3.BucketAccessControl.BUCKET_OWNER_FULL_CONTROL,
                           block_public_access=s3.BlockPublicAccess(
                                block_public_acls=True,
                                ignore_public_acls=True,
                                block_public_policy=False,  
                                restrict_public_buckets=False
                        ),
                          )
        
        # # Statement 1: Allow root full access actions
        # policy1 = iam.PolicyStatement(
        #     effect=iam.Effect.ALLOW,
        #     actions=[
        #         "s3:GetObject",
        #         "s3:List*",
        #         "s3:PutObject",
        #         "s3:PutObjectAcl"
        #     ],
        #     resources=[
        #         hangukmon_bucket.bucket_arn,
        #         f"{hangukmon_bucket.bucket_arn}/*"
        #     ],
        #     principals=[iam.ArnPrincipal(f"arn:aws:iam::{self.account}:root")]
        # )
        # hangukmon_bucket.add_to_resource_policy(policy1)

        # # Statement 2: Allow a specific IAM role to list and get objects
        # policy2 = iam.PolicyStatement(
        #     effect=iam.Effect.ALLOW,
        #     actions=[
        #         "s3:GetObject",
        #         "s3:ListBucket"
        #     ],
        #     resources=[
        #         hangukmon_bucket.bucket_arn,
        #         f"{hangukmon_bucket.bucket_arn}/*"
        #     ],
        #     principals=[iam.ArnPrincipal(f"arn:aws:iam::{self.account}:role/mufin-common-utils-stack-instancerole474183BC-4OnwcFxVq2k7")]
        # )
        # hangukmon_bucket.add_to_resource_policy(policy2)

        # # Statement 3: Allow any principal with a source IP condition
        # policy3 = iam.PolicyStatement(
        #     effect=iam.Effect.ALLOW,
        #     actions=[
        #         "s3:GetObject",
        #         "s3:List*",
        #         "s3:PutObject",
        #         "s3:PutObjectAcl"
        #     ],
        #     resources=[
        #         hangukmon_bucket.bucket_arn,
        #         f"{hangukmon_bucket.bucket_arn}/*"
        #     ],
        #     principals=[iam.AnyPrincipal()]
        # )
        # # Add the condition for source IP
        # policy3.add_conditions({
        #     "IpAddress": {"aws:SourceIp": "3.37.231.179/32"}
        # })
        # hangukmon_bucket.add_to_resource_policy(policy3)
        # policy4= iam.PolicyStatement(
        #     effect=iam.Effect.DENY,
        #     actions=[
        #         "s3:*",
        #     ],
        #     resources=[
        #         hangukmon_bucket.bucket_arn,
        #         f"{hangukmon_bucket.bucket_arn}/*"
        #     ],
        #     principals=[iam.ArnPrincipal("*")]
        # )
        # policy1.add_conditions({"Bool": {"aws:SecureTransport": "false"}})
        # hangukmon_bucket.add_to_resource_policy(policy1)
