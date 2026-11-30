import importlib.util
import unittest
from pathlib import Path

spec = importlib.util.spec_from_file_location('blog_agendar', Path(__file__).with_name('blog-agendar.py'))
ba = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ba)

VID = 'abcdefghijk'
PH = {'id': 1, 'large': 'https://images.pexels.com/x.jpeg', 'url': 'https://www.pexels.com/photo/1/',
      'photographer': 'Ana', 'photographer_url': 'https://www.pexels.com/@ana'}


def article(imagens):
    body = ''.join(f'<h2>Passo {i}</h2><p>' + 'palavra ' * 90 + '</p>' for i in range(1, 7))
    return {'title': 'T', 'excerpt': 'e', 'tags': ['a'], 'imagens': imagens,
            'content': f'<p><a href="https://www.youtube.com/watch?v={VID}">Assista</a></p>' + body}


class Agendar(unittest.TestCase):
    def test_valid(self):
        self.assertGreaterEqual(ba.validate(article([{'secao': 0, 'busca': 'x', 'alt': 'y'}]), VID), 500)

    def test_imagens_obrigatorias_1_a_2(self):
        for imgs in ([], [{'secao': i, 'busca': 'x', 'alt': 'y'} for i in range(3)]):
            with self.assertRaises(ValueError):
                ba.validate(article(imgs), VID)

    def test_secao_inexistente_ou_repetida(self):
        with self.assertRaises(ValueError):
            ba.validate(article([{'secao': 9, 'busca': 'x', 'alt': 'y'}]), VID)
        with self.assertRaises(ValueError):
            ba.validate(article([{'secao': 1, 'busca': 'x', 'alt': 'y'}, {'secao': 1, 'busca': 'z', 'alt': 'w'}]), VID)

    def test_html_com_imagem_e_recusado(self):
        a = article([{'secao': 0, 'busca': 'x', 'alt': 'y'}])
        a['content'] += '<img src="https://x/y.png">'
        with self.assertRaises(ValueError):
            ba.validate(a, VID)

    def test_figura_entra_depois_do_primeiro_paragrafo_da_secao(self):
        a = article([])
        html = ba.insert_figures(a['content'], [(0, PH, 'alt a'), (2, {**PH, 'id': 2}, 'alt b')])
        self.assertEqual(html.count('<figure'), 2)
        h2 = [html.index('<h2>Passo %d' % i) for i in (1, 2, 3)]
        self.assertTrue(h2[0] < html.index('data-pexels-secao="1"') < h2[1])
        self.assertTrue(h2[2] < html.index('data-pexels-secao="2"'))

    def test_slug(self):
        self.assertEqual(ba.slugify('Como agendar um vídeo no YouTube'), 'como-agendar-um-video-no-youtube')

    def test_horario_exige_fuso(self):
        with self.assertRaises(ValueError):
            ba.parse_date('2026-12-01T15:16:00')


if __name__ == '__main__':
    unittest.main()
