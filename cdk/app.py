#!/usr/bin/env python3
import os
import json
from enum import Enum
import aws_cdk as cdk
from aws_cdk import Tags

from stacks.hangukmon_backend_ecs import HangukmonBackendEcsFargate
from stacks.s3 import S3Stack


app = cdk.App()

tags = json.loads(os.environ.get('TAGS', '{"Product":"HANGUKMON","Owner":"MUST A"}'))
stacks = {}

class Environment(Enum):
    dev = 'Develop'
    stg = 'Staging'
    prd = 'Production'

#dev
stacks['dev_s3'] = S3Stack(app, "hangukmon-s3-dev", environment="dev", env=cdk.Environment(account='490393902061', region='ap-northeast-2'))
stacks['dev_ecs'] = HangukmonBackendEcsFargate(app, "hangukmon-ecs-dev", environment="dev", env=cdk.Environment(account='490393902061', region='ap-northeast-2'))

#stg
stacks['stg_s3'] = S3Stack(app, "hangukmon-s3-stg", environment="stg", env=cdk.Environment(account='490393902061', region='ap-northeast-2'))
stacks['stg_ecs'] = HangukmonBackendEcsFargate(app, "hangukmon-ecs-stg", environment="stg", env=cdk.Environment(account='490393902061', region='ap-northeast-2'))

#prd
stacks['prd_s3'] = S3Stack(app, "hangukmon-s3-prd", environment="prd", env=cdk.Environment(account='490393902061', region='ap-northeast-2'))
stacks['prd_ecs'] = HangukmonBackendEcsFargate(app, "hangukmon-ecs-prd", environment="prd", env=cdk.Environment(account='490393902061', region='ap-northeast-2'))


for key, stack in stacks.items():
    if key.startswith('dev'):
        Tags.of(stack).add("Environment", Environment.dev.value)
    elif key.startswith('stg'):
        Tags.of(stack).add("Environment", Environment.stg.value)
    elif key.startswith('prd'):
        Tags.of(stack).add("Environment", Environment.prd.value)

    # Common tags
    for tag_key, tag_value in tags.items():
        Tags.of(stack).add(tag_key, tag_value)

app.synth()
