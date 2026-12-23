set -e
G=https://raw.githubusercontent.com/mrdoob/three.js/r147/examples
curl -sfL -o assets/hero.glb $G/models/gltf/Soldier.glb
curl -sfL -o assets/sky.hdr $G/textures/equirectangular/venice_sunset_1k.hdr
npm pack -q three@0.147.0 >/dev/null; tar xzf three-0.147.0.tgz
cp package/build/three.min.js package/examples/js/loaders/{GLTFLoader,RGBELoader}.js assets/
