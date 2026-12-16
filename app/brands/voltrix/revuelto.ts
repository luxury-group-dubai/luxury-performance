import { paintRenderer } from './finish';

// Panel outlines in the supplied 2720 × 1530 photo. Keeping this geometry
// separate lets every swatch use the same original lighting and details.
// Body perimeter and far bumper corner. Both carbon mirrors stay outside the wrap.
// The shaded return below the bright door crease is painted down to the
// skirt seam. Follow the front fin's upturned tip past the change in light.
const body = `
  M405 853 C405 820 417 786 426 769 Q442 748 464 740
  L517 729 Q589 704 661 686 Q682 682 706 682
  Q750 666 790 657 C895 639 943 635 1018 646
  Q1062 646 1125 638 C1204 631 1282 644 1399 669
  C1467 694 1599 767 1663 800 L1686 806
  C1757 802 1824 853 1859 891
  C1873 932 1884 993 1883 1041 Q1884 1049 1879 1049
  Q1844 1064 1775 1080 Q1701 1085 1598 1082
  Q1573 1082 1554 1074 C1395 1005 1294 972 1139 933
  Q1203 997 1253 1063 Q1256 1066 1252 1071 L1192 1163
  Q1188 1168 1194 1171 L1231 1202 Q1262 1224 1295 1231
  Q1418 1229 1474 1227 Q1489 1227 1503 1216 L1559 1165
  Q1578 1146 1593 1126 Q1624 1110 1639 1106
  Q1639 1115 1636 1121 L1605 1168 L1558 1232 Q1546 1249 1537 1250
  Q1417 1255 1314 1254 Q1252 1254 1093 1214 L1097 1205
  C1103 1147 1097 1064 1080 1003
  C1063 941 1023 895 981 897 C951 897 926 923 915 961
  L916 971 Q889 1047 894 1142 L833 1127 Q823 1126 818 1121
  Q741 1101 650 1067 Q600 1044 570 1029 L514 1006 Q519 999 521 990
  C518 949 507 874 482 837 C449 788 413 810 405 853 Z

  M1853 1087 L1904 1166 L1927 1146 L1932 1146 L1926 1097
  Q1938 1141 1958 1159 Q1962 1162 1956 1170
  Q1947 1181 1925 1192 Q1922 1194 1918 1189 Z
`;

// The side intake ends at its opening. The dark reflection on the lower
// door is still paint. The windscreen cutout includes the entire bonnet
// insert up to the hood seam, including the panel between the three vents.
const trim = `
  M569 771 Q631 734 734 686 Q808 668 861 674
  C909 677 931 699 956 737 Q986 779 1010 830
  L927 853 Q898 883 888 880 Q864 866 844 843 L803 833
  Q777 841 767 810 Q743 801 720 773 L687 733
  Q658 753 604 763 L688 866 L678 975 Q676 994 665 998
  L606 1009 Q590 998 580 964 L630 850 Q613 814 569 771 Z

  M944 684 Q944 679 960 678
  C1061 666 1283 655 1401 668 Q1493 703 1661 800
  Q1686 809 1678 817 Q1666 832 1623 844
  C1556 853 1437 859 1374 857 Q1237 848 1100 837
  L1049 832 Q993 741 945 684 Z
  M1725 1030 Q1735 1022 1752 1027 Q1768 1035 1760 1055
  Q1740 1048 1725 1030 Z
  M1086 1032 L1154 1050 Q1168 1053 1148 1069 L1089 1061 Z
`;

export function revueltoPaint(original: ImageData) {
  const { data, width, height } = original;
  const mask = document.createElement('canvas');
  mask.width = width;
  mask.height = height;
  const ctx = mask.getContext('2d')!;
  ctx.scale(width / 2720, height / 1530);
  ctx.fill(new Path2D(body));
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fill(new Path2D(trim));
  const output = ctx.getImageData(0, 0, width, height);
  const coverage = new Float32Array(width * height);
  const base = data.slice();
  for (let i = 0; i < coverage.length; i++) {
    const j = 4 * i;
    const amount = output.data[j+3] / 255;
    if (!amount) continue;
    // Separate diffuse grey paint from the warm reflections of the sunset.
    const grey = (data[j] + 2 * data[j+1] + data[j+2]) / 4;
    const luma = grey / 255;
    const reflection = grey * (.18 + .82 * luma ** 2.4);
    coverage[i] = amount * Math.min(1.12, luma * 2.25) * (1 - luma ** 3);
    for (let c = j; c < j+3; c++) {
      const tint = (data[c] - grey) * (.35 + .65 * luma);
      base[c] = data[c] * (1 - amount) + (reflection + tint) * amount;
    }
  }
  output.data.set(data);
  return Object.assign(paintRenderer(output, base, coverage), { coverage, width, height });
}
