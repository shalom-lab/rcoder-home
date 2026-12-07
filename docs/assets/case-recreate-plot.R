# install.packages("ggplot2")  # if needed
library(ggplot2)
# Run from the directory containing both this script and case-recreate-data.csv.
d <- read.csv("case-recreate-data.csv")
stopifnot(nrow(d) == 4L, !anyDuplicated(d$variant),
          all(is.finite(d$estimate)), all(is.finite(d$lower)),
          all(is.finite(d$upper)), all(d$lower <= d$estimate),
          all(d$estimate <= d$upper))
d$variant <- factor(d$variant, levels = rev(d$variant))
point_colour <- "#236b73"

p <- ggplot(d, aes(estimate, variant)) +
  geom_vline(xintercept = 0, linetype = "dashed", colour = "#83929b") +
  geom_segment(aes(x = lower, xend = upper, yend = variant),
               linewidth = 0.8, colour = point_colour, lineend = "round") +
  geom_point(size = 3, shape = 21, stroke = 0.5,
             colour = "white", fill = point_colour) +
  scale_x_continuous(breaks = c(-4, -2, 0, 2, 4),
                     limits = c(-4.5, 4.5), expand = expansion(0)) +
  labs(x = "Difference vs. control (percentage points)", y = NULL) +
  theme_minimal(base_size = 13) +
  theme(panel.grid.major.y = element_blank(),
        panel.grid.minor = element_blank(),
        panel.grid.major.x = element_line(colour = "#e7edf0"),
        axis.text = element_text(colour = "#304553"),
        axis.line.x = element_line(colour = "#aab9be", linewidth = 0.4),
        plot.margin = margin(15, 20, 13, 15))

ggsave("recreated-figure.png", p, width = 6.4, height = 3.6, dpi = 160)
