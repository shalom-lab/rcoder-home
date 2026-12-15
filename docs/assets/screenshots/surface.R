# Elevation model · Maunga Whau
z <- datasets::volcano
x <- seq_len(nrow(z)) * 10
y <- seq_len(ncol(z)) * 10

# Map each facet to its mean elevation
bands <- colorRampPalette(c(
  "#112D61", "#1F75AE", "#27BAAA",
  "#A8E3A1", "#FFE05D", "#FF703D"
))(100)
h <- z[-1,-1] + z[-1,-ncol(z)] +
     z[-nrow(z),-1] + z[-nrow(z),-ncol(z)]
shade <- bands[cut(h, 100)]

par(mar = c(0, 0, 2, 0), bg = "#101E32")
persp(x, y, z, theta = 39, phi = 31,
      expand = 0.56, col = shade, box = FALSE,
      border = "#102F493B", axes = FALSE,
      shade = 0.16, ltheta = 110)
title("Maunga Whau  /  Elevation (m)",
      col.main = "#EDF6FF", adj = 0.06)
c(min = min(z), max = max(z), points = length(z))
