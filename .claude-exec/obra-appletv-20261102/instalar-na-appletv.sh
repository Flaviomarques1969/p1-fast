#!/bin/bash
# Instala o app P1 Fast TV (ios/p1fast-tv) na Apple TV PAREADA e abre.
# Uso: instalar-na-appletv.sh <id-devicectl> <udid>      (os dois saem de: xcrun devicectl list devices --json-output)
#      instalar-na-appletv.sh --testar                   (só confere pré-requisitos, sem compilar nem instalar)
# Recriado 05/11/2026 (o de 02/11 morava num temporário apagado). Passos da FICHA da obra-appletv:
# compila ASSINADO (-allowProvisioningUpdates -allowProvisioningDeviceRegistration, apontando o udid da TV)
# → confere que o perfil tem a TV → xcrun devicectl device install app → launch.
# 09/11/2026 (obra «Apple TV: navegação lenta»): compila em RELEASE. Em Debug o app espera 47–150 ms por toque do controle
# no aparelho (sem otimização do compilador); em Release, 0–14 ms (mesmo roteiro, mesmo carro; FICHA obra-appletv-replay-20261109).
set -u
RAIZ="$(cd "$(dirname "$0")/../.." && pwd)"; PROJ="$RAIZ/ios/p1fast-tv/p1fast-tv.xcodeproj"
BUNDLE=com.flaviomarques.p1fast.tv; DD="${TMPDIR:-/tmp}/p1fast-tv-dd"
falha(){ echo "FALHA: $*"; exit 1; }
[ -d "$PROJ" ] || falha "projeto não achado em $PROJ"
xcodebuild -project "$PROJ" -scheme p1fast-tv -showdestinations 2>&1 | grep -q "tvOS .* is not installed" \
  && falha "componente tvOS do Xcode não instalado (xcodebuild -downloadPlatform tvOS)"
echo "ok   projeto e componente tvOS"
if [ "${1:-}" = "--testar" ]; then echo "RESULTADO: pré-requisitos ok (sem compilar)"; exit 0; fi
ID="${1:?id do devicectl}"; UDID="${2:?udid}"
# 09/11/2026: o projeto do Xcode nasce do project.yml (fonte). O versionado tinha ficado sem ArquivoReplay/TelaReplay/
# SeguidorSuave e o build daqui falharia; regenerar SEMPRE antes de compilar (o xcodegen dá os mesmos ids para os mesmos arquivos).
command -v xcodegen >/dev/null || falha "xcodegen não instalado (brew install xcodegen)"
(cd "$RAIZ/ios/p1fast-tv" && xcodegen generate >/dev/null) || falha "xcodegen generate"
echo "ok   projeto regenerado do project.yml"
LOG="$DD-build.txt"; mkdir -p "$DD"
xcodebuild -project "$PROJ" -scheme p1fast-tv -configuration Release -destination "platform=tvOS,id=$UDID" \
  -derivedDataPath "$DD" -allowProvisioningUpdates -allowProvisioningDeviceRegistration build >"$LOG" 2>&1
grep -q "BUILD SUCCEEDED" "$LOG" || { grep -E "error:|FAILED" "$LOG" | head -15; falha "build (log: $LOG)"; }
APP="$DD/Build/Products/Release-appletvos/p1fast-tv.app"; [ -d "$APP" ] || falha ".app não achado em $APP"
echo "ok   BUILD SUCCEEDED ($LOG)"
security cms -D -i "$APP/embedded.mobileprovision" 2>/dev/null | plutil -extract ProvisionedDevices json -o - - | grep -q "$UDID" \
  || falha "perfil de assinatura não inclui a TV $UDID"
echo "ok   perfil inclui a TV"
xcrun devicectl device install app --device "$ID" "$APP" || falha "instalar"
echo "ok   instalado"
xcrun devicectl device process launch --device "$ID" "$BUNDLE" || falha "abrir"
echo "RESULTADO: instalado e aberto na Apple TV $ID"
