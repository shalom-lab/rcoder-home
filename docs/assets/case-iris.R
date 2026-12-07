# Install ggplot2 once if needed: install.packages("ggplot2")
library(ggplot2)
d <- if (file.exists("case-iris.csv")) read.csv("case-iris.csv") else datasets::iris
colours <- c(setosa = "#14776E", versicolor = "#8350A4", virginica = "#A95615")
d$Species <- factor(d$Species, levels = names(colours))
stopifnot(!anyNA(d$Species), nrow(d) > 0)
p <- ggplot(d, aes(Petal.Length, Petal.Width, colour = Species, shape = Species)) +
  geom_point(alpha = 0.76, size = 2.6) +
  scale_colour_manual(values = colours) +
  labs(x = "Petal length (cm)", y = "Petal width (cm)",
       colour = "Species", shape = "Species") +
  theme_minimal(base_size = 13) +
  theme(legend.position = "bottom")
dir.create("output", showWarnings = FALSE)
ggsave("output/case-iris.png", p, width = 8, height = 5, dpi = 160)
