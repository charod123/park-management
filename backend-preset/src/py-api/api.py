import hmac
import hashlib
import base64
import os
import time
import uuid
import requests
import ssl
import urllib
import ssl
import orjson as json
import traceback

from dotenv import load_dotenv

load_dotenv()

import urllib3
urllib3.disable_warnings()

class HIKAPI:
    def __init__(self, host, appkey, secret):
        self.appkey = appkey
        self.secret = secret
        self.host = host

    def send(self, method, accept, contenttype, body, path):
        guid = str(uuid.uuid4())
        UTC = str(int(time.time() * 1000))

        header = f'{method}\n{accept}\n{contenttype}\nx-ca-key:{self.appkey}\nx-ca-nonce:{guid}\nx-ca-timestamp:{UTC}\n{path}'
        secret = bytes(self.secret, 'utf-8')
        header_bytes = bytes(header, 'utf-8')
        signature = base64.b64encode(hmac.new(secret, header_bytes, digestmod=hashlib.sha256).digest())

        url = f'{self.host}{path}'
        x = requests.post(url, data=body, headers={
            'Accept': accept,
            'Content-Type': contenttype,
            'x-ca-key': self.appkey,
            'x-ca-timestamp': UTC,
            'x-ca-nonce': guid,
            'x-ca-signature': signature,
            'x-ca-signature-headers': 'x-ca-key,x-ca-timestamp,x-ca-nonce'
        }, verify=False)
        # import json
        # print(json.loads(x.content))
        # print(x.headers)
        return x


class PTZ_Control(HIKAPI):
    def __init__(self, host, appkey=os.environ.get('OPENAPIAPPKEY'), secret=os.environ.get('OPENAPISECRET')):
        super().__init__(host, appkey, secret)

    def get_list_presets(self, cameraIndexCode=0, filters=None):
        try:
            ret = self.send(method='POST',
                            accept='application/json',
                            contenttype='application/json;charset=UTF-8',
                            body=json.dumps({
                                "cameraIndexCode": f"{cameraIndexCode}"
                            }),
                            path='/artemis/api/video/v1/presets/searches')
            msg = ret.json()
            if int(msg['code']) == 0:
                if filters is None:
                    return msg['data']
                else:
                    filtered = []
                    # for zone filter
                    if msg['data'].get('list') is not None:
                        for preset in msg['data']['list']:
                            # A[0:9] check pattern
                            if preset['presetName'][0] in filters:
                                if preset['presetName'][1] in [str(i) for i in range(9)]:
                                    filtered.append(preset)
                    return filtered
            else:
                return {}
        except:
            traceback.print_exc()
            return {}

    def goto_preset(self, cameraIndexCode, presetIndex, speed=1):
        status = False
        try:
            # PTZ control commands (case insensitive):
            # "LEFT" (pan left),
            # "RIGHT" (pan right),
            # "UP" (tilt up),
            # "DOWN" (tilt down),
            # "ZOOM_IN" (zoom in),
            # "ZOOM_OUT" (zoom out),
            # "LEFT_UP" (pan left and tilt up),
            # "LEFT_DOWN" (pan left and tilt down),
            # "RIGHT_UP" (pan right and tilt up),
            # "RIGHT_DOWN" (pan right and tilt down),
            # "FOCUS_NEAR" (focus +),
            # "FOUCS_FAR" (focus -),
            # "IRIS_ENLARGE" (iris +),
            # "IRIS_REDUCE" (iris -),
            # "GOTO_PRESET" (call preset),
            # "RUN_PATROL" (call patrol). The maximum size of the value in this
            # field is 16 bits.
            ret = self.send(method='POST',
                            accept='application/json',
                            contenttype='application/json;charset=UTF-8',
                            body=json.dumps({
                                "cameraIndexCode": f"{cameraIndexCode}",
                                "command": "GOTO_PRESET",
                                "presetIndex": presetIndex,
                                "action": 0,  # 0=start,1=stop
                                "speed": speed
                            }),
                            path='/artemis/api/video/v1/ptzs/controlling')
            msg = ret.json()
            if int(msg['code']) == 0:
                status = True
        except:
            traceback.print_exc()
        return status


class GetEncodedDevice(HIKAPI):
    def __init__(self, host, appkey=os.environ.get('OPENAPIAPPKEY'), secret=os.environ.get('OPENAPISECRET')):
        super().__init__(host, appkey, secret)

    def encodeDeviceList(self, pageNo=1, pageSize=100):
        try:
            ret = self.send(method='POST',
                            accept='application/json',
                            contenttype='application/json;charset=UTF-8',
                            body=json.dumps({
                                    "pageNo": pageNo,
                                    "pageSize": pageSize
                            }),
                            path='/artemis/api/resource/v1/encodeDevice/encodeDeviceList')
            msg = ret.json()
            if int(msg['code']) == 0:
                return msg['data']
        except:
            traceback.print_exc()
        return {}

    def encodeDeviceListCameras(self, pageNo=1, pageSize=100):
        try:
            ret = self.send(method='POST',
                            accept='application/json',
                            contenttype='application/json;charset=UTF-8',
                            body=json.dumps({
                                    "pageNo": pageNo,
                                    "pageSize": pageSize,
                                    "deviceType": "encodeDevice"
                            }),
                            path='/artemis/api/resource/v1/cameras')
            msg = ret.json()
            if int(msg['code']) == 0:
                return msg['data']
        except:
            traceback.print_exc()
        return {}

    def get_cameraIndexCodes(self, cameraids, keys_name='PTZ'):
        encodeDevIndexCode = {}
        cameraIndexCodes = {}
        r = self.encodeDeviceList()
        if r.get('list') is not None:
            for _r in r['list']:
                if _r['encodeDevName'] in cameraids:
                    encodeDevIndexCode[_r['encodeDevIndexCode']] = _r['encodeDevName']
        r = self.encodeDeviceListCameras()
        if r.get('list') is not None:
            for _r in r['list']:
                if _r['encodeDevIndexCode'] in encodeDevIndexCode.keys():
                    if cameraIndexCodes.get(encodeDevIndexCode[_r['encodeDevIndexCode']]) is None:
                        cameraIndexCodes[encodeDevIndexCode[_r['encodeDevIndexCode']]] = {
                            _r['cameraName']: _r['cameraIndexCode']
                        }
                    else:
                        cameraIndexCodes[encodeDevIndexCode[_r['encodeDevIndexCode']]][_r['cameraName']] = _r['cameraIndexCode']
                    # if keys_name in _r['cameraName']:  # camera 1 is ptz
                    #     cameraIndexCodes[encodeDevIndexCode[_r['encodeDevIndexCode']]] = _r['cameraIndexCode']
        return cameraIndexCodes


class GetLiveViewURL(HIKAPI):
    def __init__(self, host, appkey=os.environ.get('OPENAPIAPPKEY'), secret=os.environ.get('OPENAPISECRET')):
        super().__init__(host, appkey, secret)
        self.hostname = host.replace('https://', '')

    def get(self, cameraIndexCode, streamType=0, transmode=0):
        # Stream types: 0-main stream (default), 1-sub-stream. And its maximum size is 32 bits.
        # Transfer protocol types: 0-UDP, 1-TCP (default). And its maximum size is 32 bits.
        try:
            ret = self.send(method='POST',
                            accept='application/json',
                            contenttype='application/json;charset=UTF-8',
                            body=json.dumps({
                                "cameraIndexCode": f"{cameraIndexCode}",
                                "streamType": streamType,
                                "protocol": "rtsp_s",
                                "transmode": transmode
                            }),
                            path='/artemis/api/video/v1/cameras/previewURLs')
            msg = ret.json()
            if int(msg['code']) == 0:
                f = msg['data']['url'].replace("rtsp://", "")
                idx = f.find(':')
                return f'rtsp://{self.hostname}{f[idx:]}'
        except:
            traceback.print_exc()
        return None


if __name__ == "__main__":
    context_encodelist = GetEncodedDevice(host='https://zsecu.com')
    context_ptzapi = PTZ_Control(host='https://zsecu.com')
    context_LiveURL = GetLiveViewURL(host='https://zsecu.com')

    print(context_LiveURL.get(61, 0, 0))
    exit()

    presets_list = context_ptzapi.get_list_presets()
    if presets_list.get('total') is not None:
        if presets_list.get('total') > 0:
            for preset in presets_list['list']:
                print(preset)
    # for presets in presets_list:
    #     print(presets)
    # goto_result = ptzapi.goto_preset(1)
    # print(goto_result)

    # api.send(method='POST',
    #         accept='application/json',
    #         contenttype='application/json;charset=UTF-8',
    #         body=json.dumps({
    #             "pageNo": 1,
    #             "pageSize": 100,
    #             "deviceType": "encodeDevice"
    #         }),
    #         path='/artemis/api/resource/v1/cameras')

    # api.send(method='POST',
    #         accept='application/json',
    #         contenttype='application/json;charset=UTF-8',
    #         body=json.dumps({
    #             "cameraIndexCode": "61"
    #         }),
    #         path='/artemis/api/video/v1/presets/searches')

    # # with open('cert.pem', 'w') as fd:
    # #     fd.write(ssl.get_server_certificate(('zsecu.com', 443)))
    # # exit()
    # # appkey = '28446987'
    # # appsecert = '38cUB5ROpP1KfbvoczsN'

    # appkey = '23438395'
    # appsecert = 'WT1E38DexZYAveaOltEg'

    # Method='POST'
    # Accept='application/json'
    # ContentType='application/json;charset=UTF-8'
    # AK=appkey
    # UTC=str(int(time.time()*1000))
    # URL='/artemis/api/resource/v1/cameras'

    # # 'Accept:application/json\nContent-Type:application/json;charset=UTF-8\nx-ca-key:23438395\nx-ca-timestamp:1592894521052\nx-ca-nonce:0049395a-85a5-4991-8240-148dcf3e3612\nx-ca-signature:2FF0hDn1StqFrsD3HKDJao2erwyCoRaK3abSv6QSbDc=\nx-ca-signature-headers:x-ca-key,x-ca-timestamp,x-ca-nonce\n'
    # # '{"pageNo": 1,"pageSize":100,"deviceType":"encodeDevice"}'
    # # UTC=str(1592894521052)
    # guid = '0049395a-85a5-4991-8240-148dcf3e3612'
    # # header = f'{Method}\n{Accept}\n{ContentType}\n{AK}\n{guid}\n{UTC}\n{URL}'
    # header = f'{Method}\n{Accept}\n{ContentType}\nx-ca-key:{AK}\nx-ca-nonce:{guid}\nx-ca-timestamp:{UTC}\n{URL}'
    # # header = f'x-ca-key:{AK}\nx-ca-nonce:{guid}\nx-ca-timestamp:{UTC}\n{URL}'

    # print(header)
    # secret = bytes(appsecert, 'utf-8')
    # header_bytes = bytes(header, 'utf-8')
    # signature = base64.b64encode(hmac.new(secret, header_bytes, digestmod=hashlib.sha256).digest())

    # print(signature)

    # url = f'https://zsecu.com{URL}'
    # print(url)
    # # url = f'http://127.0.0.1:8080{URL}'
    # x = requests.post(url, json={
    #     "pageNo": 1,
    #     "pageSize": 100,
    #     "deviceType": "encodeDevice"
    # }, headers={
    #     'Accept':'application/json',
    #     'Content-Type':'application/json;charset=UTF-8',
    #     'x-ca-key':AK,
    #     'x-ca-timestamp':UTC,
    #     'x-ca-nonce':guid,
    #     'x-ca-signature':signature,
    #     'x-ca-signature-headers':'x-ca-key,x-ca-timestamp,x-ca-nonce'
    # }, verify=False)
    # print(x.headers)

    # import json
    # print(json.loads(x.content))
    # # appkey = '28446987'
    # # Method='POST'
    # # AK=appkey
    # # GUID='0049395a-85a5-4991-8240-148dcf3e3612'
    # # URL='/artemis/api/example?a-body=a&qa=a&qb=B&x-body=x'

    # # header = f'''{Method}
    # # {Accept}
    # # {ContentType}
    # # x-ca-key:{AK}
    # # x-ca-timestamp:{UTC}
    # # x-ca-nonce:{guid}
    # # x-ca-signature:{signature}
    # # x-ca-signature-headers:x-ca-key,x-ca-timestamp,x-ca-nonce
    # # {URL}'''

    # # print(json.loads(x.content))
    # # # signature = hmac.new(
    # # #     appsecert.encode('utf-8'),
    # # #     msg=message.encode('utf-8'),
    # # #     digestmod=hashlib.sha256
    # # # ).hexdigest()
    # # # base64.decode(signature)
    # # # print(signature)
