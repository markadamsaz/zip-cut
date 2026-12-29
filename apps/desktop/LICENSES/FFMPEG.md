# FFmpeg in Zip Cut

Zip Cut comes with one FFmpeg program for Macs with Apple silicon: `Resources/bin/darwin-arm64/ffmpeg`. Zip Cut runs it as a separate program to read, convert and save video and sound. It is not linked into Zip Cut.

## License

It is configured with `--enable-gpl` (it includes x264, x265 and vid.stab) and without `--enable-nonfree` or `--enable-version3`. It is shared under the **GNU General Public License, version 2 or later**. The full text is next to this file in `GPL-2.0.txt`.

FFmpeg is copyright the FFmpeg developers. x264 is copyright VideoLAN and its authors. x265 is copyright MulticoreWare and its authors. The other parts belong to their own authors and keep their own licenses, which are in the source archive.

## Source code

Built from the official sources by `apps/desktop/scripts/build-ffmpeg.sh` in the Zip Cut project. Versions are listed in `VERSIONS.txt` inside the source archive.

The complete source code for this exact program, with the build script, is offered at the same place as the Zip Cut download, as `Zip-Cut-FFmpeg-source.tar.gz`. For at least three years after you got your copy, you can also ask for it at https://markadamsaz.com.

## The rest of Zip Cut

Zip Cut's own code is a separate work under the MIT License. Only the FFmpeg program is covered by the GPL.
