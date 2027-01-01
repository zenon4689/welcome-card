// 신입생 휴대폰의 답을 MC 화면으로 전해 주는 공개 중계 서버. 하나가 멈춰도 되도록 둘을 함께 씁니다.
// 답은 암호화되어 지나가고, 저장은 MC 화면이 합니다.
window.RELAYS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
