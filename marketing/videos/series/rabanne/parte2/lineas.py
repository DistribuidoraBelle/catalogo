L=[
("intro","Rabán, parte dos: el trofeo. La familia Ínvictus, la de los ganadores."),
("18471","El campeón original. Ínvictus: pomelo, notas marinas y ámbar gris. El frasco es un trofeo."),
("42891","El ganador de la noche. Ínvictus Intense: azahar, pimienta negra y ámbar."),
("54323","Una leyenda. Ínvictus Léyend: notas marinas, geranio y ámbar rojo."),
("65177","Para festejar la victoria. Ínvictus Víctori: limón, incienso y vainilla."),
("72557","El de platino. Ínvictus Plátinum: absenta, pomelo y pachulí. Fresco y distinto."),
("78575","El más intenso del podio. Ínvictus Víctori Elíxir: lavanda, incienso y haba tonka."),
("90433","La versión parfum. Ínvictus Parfúm: lavanda, pimienta rosa y sándalo. Elegante y moderno."),
("106576","El más fresco del equipo. Ínvictus Acua: pomelo, notas marinas y maderas ambaradas."),
("103462","La copa más alta. Ínvictus Víctori Absolú: pimienta negra, ámbar y sándalo."),
("126365","Y el último campeón. Ínvictus Elíxir: sal mineral, ciprés y vainilla."),
("out","¿Con cuál te quedás? Comentalo. Y si querés ver las otras partes de la serie, o más series de perfumes, están todas en nuestro perfil: ¡seguinos! Los encontrás en distribuidora Bel, punto com."),
]
import json,subprocess,sys
for k,t in L:
    body=json.dumps({"text":t,"model_id":"eleven_v4","voice_settings":{"stability":0.30,"similarity_boost":0.85,"style":0.70,"speed":1.06}})
    r=subprocess.run(['curl','-s','-o','voz/%s.mp3'%k,'-w','%{http_code}','-X','POST','https://api.elevenlabs.io/v1/text-to-speech/DzZyY3xqjLUXGaT9wykC?output_format=mp3_44100_128','-H','xi-api-key: x','-H','Content-Type: application/json','-d',body],capture_output=True,text=True)
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i','voz/%s.mp3'%k,'-af','silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse','voz/%s.wav'%k])
    print(k,r.stdout)
