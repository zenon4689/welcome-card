# 신입생 소개 카드

- `index.html`: 신입생이 QR로 열어 쓰는 소개 카드
- `mc.html`: 답을 받아 저장하고 보여 주는 MC 화면
- `fields.js`: 소개 카드 문항. 문항은 여기서 더하거나 바꿉니다.
- `crypto.js`: 답을 암호화하고 푸는 코드
- `config.js`: 중계 주소

답은 이 저장소에 올라가지 않습니다. 휴대폰에서 암호화되어 공개 MQTT 중계 서버([EMQX](https://www.emqx.com/en/mqtt/public-mqtt5-broker), [HiveMQ](https://www.hivemq.com/mqtt/public-mqtt-broker/))를 거쳐 MC 화면으로 가고, MC 화면을 연 브라우저에 저장됩니다.

QR은 [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (MIT)를, 전송은 [MQTT.js](https://github.com/mqttjs/MQTT.js) (MIT)를 사용합니다.
