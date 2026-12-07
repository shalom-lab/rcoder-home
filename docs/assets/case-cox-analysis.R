# Synthetic subscription churn case. Keep case-cox-input.csv beside this script.
# days: time observed; churned: 1 = cancelled, 0 = still active at last contact.
# guided: 1 = guided onboarding, 0 = self-service; activity: prior usage count.
library(survival)

d <- read.csv("case-cox-input.csv")
stopifnot(all(d$days > 0), all(d$churned %in% 0:1), all(d$guided %in% 0:1),
          !anyNA(d), !anyDuplicated(d$subscriber))
m <- coxph(Surv(days, churned) ~ guided + activity, data = d,
           ties = "efron", x = TRUE)
ci <- exp(confint(m))
hr <- data.frame(term = names(coef(m)), hazard_ratio = exp(coef(m)),
                 ci95_low = ci[, 1], ci95_high = ci[, 2],
                 row.names = NULL)
write.csv(hr, "case-cox-results.csv", row.names = FALSE)

# A large p-value does not establish proportional hazards; inspect the plots too.
ph <- cox.zph(m)
print(ph)
plot(ph)
