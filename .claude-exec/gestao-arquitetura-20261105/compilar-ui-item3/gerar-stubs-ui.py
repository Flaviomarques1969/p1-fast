# Gera o que o compilador de XAML do Windows geraria para o C#: um campo por x:Name (tipo do elemento)
# + InitializeComponent vazio. Fail-closed: elemento de tipo desconhecido = erro (não chuta).
import sys, xml.etree.ElementTree as ET
ui, saida = sys.argv[1], sys.argv[2]
P = '{http://schemas.microsoft.com/winfx/2006/xaml/presentation}'
X = '{http://schemas.microsoft.com/winfx/2006/xaml}Name'
NS = {
  'Microsoft.UI.Xaml.Controls': 'Grid Border StackPanel TextBlock Canvas Viewbox Image',
  'Microsoft.UI.Xaml.Shapes': 'Rectangle Ellipse Path Polygon Line Polyline',
  'Microsoft.UI.Xaml.Media': 'ScaleTransform TranslateTransform RotateTransform TransformGroup RadialGradientBrush '
                             'LinearGradientBrush GradientStop RectangleGeometry SolidColorBrush',
  'Microsoft.UI.Xaml.Media.Animation': 'Storyboard DoubleAnimation',
}
TIPO = {t: ns for ns, ts in NS.items() for t in ts.split()}
r = ET.parse(f'{ui}/MainWindow.xaml').getroot()
campos = []
for e in r.iter():
    nome = e.get(X) or e.get('Name')
    if not nome: continue
    if not e.tag.startswith(P): sys.exit(f'ERRO: {nome} tem tipo fora do namespace padrão: {e.tag}')
    t = e.tag[len(P):]
    if t not in TIPO: sys.exit(f'ERRO: tipo sem mapa: {t} ({nome})')
    campos.append(f'    internal global::{TIPO[t]}.{t} {nome} = null!;')
assert len(campos) == len({c.split()[-3] for c in campos}), 'nome repetido'
open(saida + '/MainWindow.g.cs', 'w').write(
  '#nullable enable\nnamespace P1Fast.Cockpit.UI;\npartial class MainWindow : global::Microsoft.UI.Xaml.Window\n{\n'
  + '\n'.join(campos) + '\n    private void InitializeComponent() { }\n}\n')
open(saida + '/App.g.cs', 'w').write(
  'namespace P1Fast.Cockpit.UI;\npartial class App : global::Microsoft.UI.Xaml.Application\n{\n'
  '    private void InitializeComponent() { }\n}\n')
print(f'{len(campos)} campos gerados do MainWindow.xaml')
