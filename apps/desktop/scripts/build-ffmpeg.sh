#!/bin/bash
# Builds the FFmpeg inside Zip Cut from official source, for Apple silicon Macs.
# x264, x265 and vid.stab make this copy GPL (version 2 or later). It runs as a separate program.
# Usage: scripts/build-ffmpeg.sh <empty folder to build in>
# Needs: Command Line Tools, plus cmake 3 (not 4: x265 will not configure with it), ninja, meson and pkgconf, all from pip.
# Leaves the program in resources/bin/darwin-arm64 and every source it used in <folder>/sources.tar.gz.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
mkdir -p "${1:?Give a folder to build in}"; W="$(cd "$1" && pwd)"; P="$W/out"; J="${JOBS:-4}"
export MACOSX_DEPLOYMENT_TARGET=13.0 CMAKE_POLICY_VERSION_MINIMUM=3.5
export CFLAGS="-O3 -arch arm64 -mmacosx-version-min=13.0 -ffile-prefix-map=$W=." CXXFLAGS="-O3 -arch arm64 -mmacosx-version-min=13.0 -ffile-prefix-map=$W=." LDFLAGS="-arch arm64 -mmacosx-version-min=13.0"
export PKG_CONFIG_PATH="$P/lib/pkgconfig" PKG_CONFIG_LIBDIR="$P/lib/pkgconfig"
mkdir -p "$W/src" "$P"
get() { # name, address, tag or commit
  [ -d "$W/src/$1" ] && return
  git init -q "$W/src/$1"; git -C "$W/src/$1" fetch -q --depth 1 "$2" "$3"
  git -C "$W/src/$1" -c advice.detachedHead=false checkout -q FETCH_HEAD
  echo "$1 $3 $(git -C "$W/src/$1" rev-parse HEAD) $2" >> "$W/src/VERSIONS.txt"
}
done_with() { [ -e "$W/$1.done" ]; }
get x264 https://code.videolan.org/videolan/x264.git b35605ace3ddf7c1a5d67a2eb553f034aef41d55 &
get x265 https://bitbucket.org/multicoreware/x265_git.git refs/tags/4.1 &
get vidstab https://github.com/georgmartius/vid.stab.git refs/tags/v1.1.1 &
get opus https://github.com/xiph/opus.git refs/tags/v1.5.2 &
get vpx https://github.com/webmproject/libvpx.git refs/tags/v1.15.2 &
wait
get svtav1 https://gitlab.com/AOMediaCodec/SVT-AV1.git refs/tags/v2.3.0 &
get dav1d https://code.videolan.org/videolan/dav1d.git refs/tags/1.5.1 &
get freetype https://github.com/freetype/freetype.git refs/tags/VER-2-13-3 &
get harfbuzz https://github.com/harfbuzz/harfbuzz.git refs/tags/10.4.0 &
get ffmpeg https://github.com/FFmpeg/FFmpeg.git refs/tags/n7.1.5 &
if [ ! -d "$W/src/lame" ]; then
  curl -sSL -o "$W/lame.tgz" https://downloads.sourceforge.net/project/lame/lame/3.100/lame-3.100.tar.gz
  echo "ddfe36cab873794038ae2c1210557ad34857a4b6bdc515785d1da9e175b1da1e  $W/lame.tgz" | shasum -a 256 -c -
  tar xzf "$W/lame.tgz" -C "$W/src"; mv "$W/src/lame-3.100" "$W/src/lame"
  echo "lame 3.100 sha256:ddfe36cab873794038ae2c1210557ad34857a4b6bdc515785d1da9e175b1da1e https://lame.sourceforge.io" >> "$W/src/VERSIONS.txt"
fi
wait
[ "$(ls -d "$W"/src/*/ | wc -l | tr -d ' ')" = 11 ] || { echo "a source is missing"; exit 1; }
# Exactly what this copy is built from, before building changes anything.
[ -e "$W/sources.tar.gz" ] || { cp "$0" "$W/src/build-ffmpeg.sh"; tar -C "$W" --exclude .git -czf "$W/sources.tar.gz" src; }

cm() { # name, source folder, options
  done_with "$1" && return; local n="$1" s="$2"; shift 2
  cmake -G Ninja -S "$W/src/$s" -B "$W/b-$n" -DCMAKE_BUILD_TYPE=Release -DCMAKE_INSTALL_PREFIX="$P" -DCMAKE_INSTALL_LIBDIR=lib -DBUILD_SHARED_LIBS=OFF -DCMAKE_OSX_ARCHITECTURES=arm64 "$@" >"$W/$n.log" 2>&1
  cmake --build "$W/b-$n" -j "$J" >>"$W/$n.log" 2>&1 || { tail -30 "$W/$n.log"; exit 1; }
  [ "$n" = x265-10 ] || cmake --install "$W/b-$n" >>"$W/$n.log" 2>&1
  touch "$W/$n.done"; echo "built $n"
}
auto() { # name, options: the ones with a configure script
  done_with "$1" && return; local n="$1"; shift
  (cd "$W/src/$n" && ./configure --prefix="$P" "$@" && make -j "$J" && make install) >"$W/$n.log" 2>&1 || { tail -30 "$W/$n.log"; exit 1; }
  touch "$W/$n.done"; echo "built $n"
}
auto x264 --enable-static --disable-cli --enable-pic
# x265 in 8 and 10 bit, in one library (10 bit is what HDR needs).
cm x265-10 x265/source -DHIGH_BIT_DEPTH=ON -DEXPORT_C_API=OFF -DENABLE_SHARED=OFF -DENABLE_CLI=OFF
cp "$W/b-x265-10/libx265.a" "$W/libx265_main10.a"
if ! done_with x265; then
  cm x265 x265/source -DENABLE_SHARED=OFF -DENABLE_CLI=OFF -DLINKED_10BIT=ON -DEXTRA_LIB="$W/libx265_main10.a"
  mv "$P/lib/libx265.a" "$W/libx265_main.a"
  libtool -static -o "$P/lib/libx265.a" "$W/libx265_main.a" "$W/libx265_main10.a" 2>/dev/null
fi
# x265 only writes this file when it is built from a full copy of its history.
[ -e "$P/lib/pkgconfig/x265.pc" ] || printf 'prefix=%s\nName: x265\nDescription: H.265 encoder\nVersion: 4.1\nLibs: -L${prefix}/lib -lx265\nLibs.private: -lc++\nCflags: -I${prefix}/include\n' "$P" > "$P/lib/pkgconfig/x265.pc"
cm vidstab vidstab -DUSE_OMP=OFF
cm opus opus -DOPUS_BUILD_PROGRAMS=OFF
cm svtav1 svtav1 -DBUILD_APPS=OFF -DBUILD_DEC=OFF -DBUILD_TESTING=OFF
cm freetype freetype -DFT_DISABLE_ZLIB=ON -DFT_DISABLE_BZIP2=ON -DFT_DISABLE_PNG=ON -DFT_DISABLE_HARFBUZZ=ON -DFT_DISABLE_BROTLI=ON
cm harfbuzz harfbuzz -DHB_HAVE_FREETYPE=ON -DHB_BUILD_SUBSET=OFF -DHB_HAVE_CORETEXT=OFF -DCMAKE_PREFIX_PATH="$P"
auto lame --disable-shared --enable-static --disable-frontend --disable-decoder --build=aarch64-apple-darwin --host=aarch64-apple-darwin
auto vpx --target=arm64-darwin22-gcc --disable-shared --enable-static --disable-examples --disable-tools --disable-docs --disable-unit-tests --enable-vp9-highbitdepth --enable-pic
if ! done_with dav1d; then
  (meson setup "$W/b-dav1d" "$W/src/dav1d" --prefix="$P" --libdir=lib --buildtype=release --default-library=static -Denable_tools=false -Denable_tests=false && ninja -C "$W/b-dav1d" -j "$J" install) >"$W/dav1d.log" 2>&1 || { tail -30 "$W/dav1d.log"; exit 1; }
  touch "$W/dav1d.done"; echo "built dav1d"
fi
cd "$W/src/ffmpeg"
unset CFLAGS CXXFLAGS LDFLAGS; export CPATH="$P/include" LIBRARY_PATH="$P/lib"
./configure --prefix=/zip-cut --cc=clang --arch=arm64 --extra-cflags="-mmacosx-version-min=13.0" --extra-ldflags="-mmacosx-version-min=13.0" --extra-libs="-lc++" \
  --pkg-config=pkgconf --pkg-config-flags=--static --disable-autodetect --disable-network --disable-doc --disable-debug --disable-ffplay --disable-ffprobe --disable-indevs --enable-indev=lavfi --disable-outdevs \
  --enable-gpl --enable-videotoolbox --enable-audiotoolbox --enable-zlib \
  --enable-libx264 --enable-libx265 --enable-libvidstab --enable-libopus --enable-libmp3lame --enable-libvpx --enable-libsvtav1 --enable-libdav1d --enable-libfreetype --enable-libharfbuzz >"$W/ffmpeg.log" 2>&1 || { tail -30 "$W/ffmpeg.log" ffbuild/config.log; exit 1; }
make -j "$J" >>"$W/ffmpeg.log" 2>&1 || { tail -30 "$W/ffmpeg.log"; exit 1; }
strip ffmpeg
OUT="$ROOT/resources/bin/darwin-arm64"; mkdir -p "$OUT"; cp ffmpeg "$OUT/ffmpeg"
echo "ffmpeg $(du -h ffmpeg | cut -f1), sha256 $(shasum -a 256 ffmpeg | cut -d' ' -f1)"
otool -L ffmpeg | grep -v '/usr/lib\|/System/Library' || true
