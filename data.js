// Complete CS3803 Probability Theory Study Data
// Combines: 5-Day SEE Study Plan + Official Syllabus (Modules 1-5) + All Zip PDFs + Formulas + CIE Practice

window.PROB_DATA = {
  meta: {
    courseCode: "CS3803",
    courseName: "Probability Theory",
    examName: "SEE (Semester End Examination)",
    examDateISO: "2026-12-08T09:00:00+05:30",
    examDateLabel: "Tuesday, 8 December 2026",
    paperPattern: "5 main questions × 2 subparts × 5 marks = 50 marks (Same pattern as CIE 2, 5 marks each subpart — Theory + Numericals)",
    totalPlannedHours: 14.75
  },

  days: [
    {
      id: "day1",
      dayNum: 1,
      dateLabel: "FRI 4 DEC",
      timeSlot: "Evening • ≈ 2 Hours",
      title: "Build the Foundation",
      subtitle: "Sample Space, Conditional Probability & Bayes' Theorem",
      color: "#6366f1",
      accent: "#eef2ff",
      pdfs: [
        { name: "1 Conditional Probability.pdf", status: "FULL" },
        { name: "2 Bayes Theorem and Law of Total Probability.pdf", status: "FULL" },
        { name: "Questions done in Class.pdf (Selected)", status: "PARTIAL" }
      ],
      note: "No separately numbered Tutorial 1 PDF in folder; complete both topic PDFs + selected class questions.",
      topics: [
        {
          id: "d1-t1",
          title: "Probability Basics: Sample Space, Events, Complement, AND/OR",
          minutes: 30,
          module: "m1",
          tag: "Foundation",
          highYield: true,
          source: "Class Slides / Syllabus Mod 1",
          formula: "P(A^c) = 1 - P(A), \\quad P(A \\cup B) = P(A) + P(B) - P(A \\cap B)",
          notes: "Sample space S is all possible outcomes. Mutually exclusive means A ∩ B = ∅, so P(A ∪ B) = P(A) + P(B). Axioms: 0 ≤ P(E) ≤ 1, P(S) = 1, countable additivity.",
          example: "If P(A)=0.4, P(A∪B)=0.7, P(B)=p: if mutually exclusive p=0.3; if independent 0.7=0.4+p−0.4p ⇒ p=0.5."
        },
        {
          id: "d1-t2",
          title: "Conditional Probability & Multiplication Rule",
          minutes: 40,
          module: "m1",
          tag: "Core Numerical",
          highYield: true,
          source: "1 Conditional Probability.pdf",
          formula: "P(E \\mid F) = \\frac{P(E \\cap F)}{P(F)}, \\quad P(E \\cap F) = P(E \\mid F)P(F)",
          notes: "Restricts sample space to F (with P(F)>0). General multiplication rule: P(E₁∩E₂∩...∩Eₙ) = P(E₁)P(E₂|E₁)...P(Eₙ|E₁∩...∩Eₙ₋₁). Independence: P(A|B)=P(A) ⇔ P(A∩B)=P(A)P(B).",
          example: "CIE 1 Q1: Two dice rolled. A={sum is 7}, B={at least one 6}. |B|=11, A∩B={(1,6),(6,1)} ⇒ P(A|B) = 2/11."
        },
        {
          id: "d1-t3",
          title: "Law of Total Probability & Bayes' Theorem",
          minutes: 35,
          module: "m1",
          tag: "Guaranteed 5-Mark",
          highYield: true,
          source: "2 Bayes Theorem and Law of Total Probability.pdf",
          formula: "P(B) = \\sum_{i=1}^n P(B\\mid A_i)P(A_i), \\quad P(A_j\\mid B) = \\frac{P(B\\mid A_j)P(A_j)}{\\sum_{i=1}^n P(B\\mid A_i)P(A_i)}",
          notes: "Partition S into mutually exclusive, exhaustive events A₁,...,Aₙ. Use Total Probability to find overall P(B), then Bayes' rule to flip conditioning P(cause | effect).",
          example: "CIE 1 Q6: Box 1 (1G,1R), Box 2 (2G,3R), equal chance. Given Green drawn: P(B₁|G) = (1/2·1/2) / (1/2·1/2 + 2/5·1/2) = 5/9."
        },
        {
          id: "d1-t4",
          title: "Definitions & Quick Quiz (Mod 1 Recall)",
          minutes: 15,
          module: "m1",
          tag: "5-Mark Theory",
          highYield: false,
          source: "Class Questions + CIE 1",
          formula: "P(E_1 \\cup E_2 \\cup \\dots) = \\sum P(E_i) \\text{ for disjoint } E_i",
          notes: "Write crisp 5-mark definitions: Probability space, Partition of S, Independence vs Mutually Exclusive (disjoint events with >0 prob are NEVER independent!).",
          example: "Prove conditional probability P_F(E) = P(E|F) satisfies all 3 probability axioms."
        }
      ]
    },
    {
      id: "day2",
      dayNum: 2,
      dateLabel: "SAT 5 DEC",
      timeSlot: "4 Hours",
      title: "Discrete Distributions",
      subtitle: "Bernoulli, Binomial, Poisson & Geometric Mastery",
      color: "#ec4899",
      accent: "#fdf2f8",
      pdfs: [
        { name: "Tutorial 2_ Binomial Distribution, Possions distribution, Bernaulli.pdf", status: "FULL" },
        { name: "Tutorial 4_Geometric Distribution.pdf", status: "FULL" },
        { name: "Practice Questions of Geometric Distribution.pdf", status: "FULL" }
      ],
      note: "Master identifying which distribution fits a word problem! Show PMF formula, parameters, substitution, and answer.",
      topics: [
        {
          id: "d2-t1",
          title: "Bernoulli Distribution: PMF, Mean & Variance",
          minutes: 45,
          module: "m2",
          tag: "Foundation",
          highYield: true,
          source: "Tutorial 2 (Ch 6)",
          formula: "P(X=x) = p^x(1-p)^{1-x}, \\; x\\in\\{0,1\\}; \\quad \\mathbb{E}[X]=p, \\; \\text{Var}(X)=p(1-p)",
          notes: "Single trial with 2 outcomes: Success (1) with prob p, Failure (0) with prob 1−p. Since X²=X, E[X²]=p, so Var(X)=p−p²=p(1−p).",
          example: "Sum of n independent Bern(p) random variables gives Binomial(n, p)."
        },
        {
          id: "d2-t2",
          title: "Binomial Distribution: Identify n, p & Probabilities",
          minutes: 75,
          module: "m2",
          tag: "High-Yield Numerical",
          highYield: true,
          source: "Tutorial 2 + CIE 1",
          formula: "P(X=k) = \\binom{n}{k}p^k(1-p)^{n-k}, \\quad \\mathbb{E}[X]=np, \\; \\text{Var}(X)=np(1-p)",
          notes: "Fixed n independent Bernoulli trials with constant p. Watch for 'at least', 'at most', 'fewer than' — use complement 1 − P(X ≤ ...).",
          example: "CIE 1 Q7: Fair coin tossed 4 times, P(at least 3 heads) = P(X=3)+P(X=4) = 4/16 + 1/16 = 5/16."
        },
        {
          id: "d2-t3",
          title: "Poisson Distribution & Poisson Approximation to Binomial",
          minutes: 45,
          module: "m2",
          tag: "High-Yield Numerical",
          highYield: true,
          source: "Tutorial 2 (Ch 6)",
          formula: "P(X=k) = e^{-\\lambda}\\frac{\\lambda^k}{k!}, \\quad \\mathbb{E}[X]=\\lambda, \\; \\text{Var}(X)=\\lambda \\quad (\\lambda = np)",
          notes: "Models rare events in fixed time/space. Scales linearly with interval (e.g., 2/hr ⇒ λ=6 in 3 hrs). Approximates Binom(n,p) when n is large, p is small, λ = np.",
          example: "CIE 1 Q8: Avg 2 calls/hr ⇒ λ=2. P(X=2) = e⁻²(2²/2!) = 2e⁻²."
        },
        {
          id: "d2-t4",
          title: "Geometric Distribution: First Success & 3 Conditions",
          minutes: 45,
          module: "m2",
          tag: "CIE 2 Pattern!",
          highYield: true,
          source: "Tutorial 4 + Geometric Practice PDF",
          formula: "P(X=k) = (1-p)^{k-1}p, \\quad F(k) = 1-(1-p)^k, \\quad \\mathbb{E}[X]=\\frac{1}{p}, \\; \\text{Var}(X)=\\frac{1-p}{p^2}",
          notes: "3 Conditions (asked in CIE 2 Q1!): (1) Trials are independent, (2) Two outcomes (success/failure), (3) Constant success prob p. Also P(X > k) = (1−p)^k.",
          example: "CIE 2 Q2: Positive result prob p=0.20. P(first positive on 4th trial) = (0.8)³(0.2) = 0.1024."
        },
        {
          id: "d2-t5",
          title: "Discrete Theory Recall + Extra Syllabus Topics (Random Walk, Gambler's Ruin, Multinomial)",
          minutes: 30,
          module: "m2",
          tag: "Syllabus Gap + Practice",
          highYield: true,
          source: "Syllabus Mod 2 + Ch 4/Ch 6 Notes",
          formula: "P(\\text{Multinomial}) = \\frac{n!}{k_1!\\cdots k_r!}p_1^{k_1}\\cdots p_r^{k_r}, \\quad y(n)=\\frac{n}{N}\\text{ (fair ruin)}",
          notes: "Cover basic formulas for Simple Random Walk (Sₙ = X₁+...+Xₙ), Distribution of Fortune, Gambler's Ruin (P(reach N from i) = i/N if p=1/2; else (1−(q/p)^i)/(1−(q/p)^N)), Negative Binomial & Hypergeometric.",
          example: "Ch 4 Ex 4.8: Fair coin, start with $50, target $200 ⇒ P(200 | 50) = 50/200 = 1/4."
        }
      ]
    },
    {
      id: "day3",
      dayNum: 3,
      dateLabel: "SUN 6 DEC",
      timeSlot: "4 Hours",
      title: "Continuous Distributions + Chebyshev & MGF",
      subtitle: "PDF, CDF, Normal/Exp/Gamma, Chebyshev & Moments",
      color: "#8b5cf6",
      accent: "#f5f3ff",
      pdfs: [
        { name: "Tutorial 3_ Continious Distribution.pdf", status: "HALF" },
        { name: "Tutorial 6_Chebyshevs Inequality.pdf", status: "FULL" },
        { name: "Tutorial 7a.pdf", status: "FULL REVIEW" },
        { name: "Tutorial 7_Moment Generating Functions.pdf", status: "PARTIAL" },
        { name: "Tutorial 8_Expectation.pdf", status: "PARTIAL" }
      ],
      note: "Day 3 builds continuous calculus skills + Chebyshev (very scoring!) + MGF basics. Finish remaining Tutorial 3 & 8 on Day 4.",
      topics: [
        {
          id: "d3-t1",
          title: "Integration Basics, PDF & CDF (Normalization + Bounds)",
          minutes: 60,
          module: "m3",
          tag: "Core Numerical",
          highYield: true,
          source: "Tutorial 3 (Ch 7)",
          formula: "\\int_{-\\infty}^{\\infty} f(x)\\,dx = 1, \\quad F_X(y)=\\int_{-\\infty}^y f(x)\\,dx, \\quad P(a\\le X\\le b)=F(b)-F(a)",
          notes: "Power rule ∫xⁿ dx = xⁿ⁺¹/(n+1), ∫e^{ax} dx = e^{ax}/a. Remember P(X = a) = 0 for continuous RVs! To find constant c, integrate f(x) over support and set = 1.",
          example: "CIE 1 Q10: f(x)=3/x⁴ for x≥1 ⇒ F(x)=1−1/x³. P(X<2 | X≥3/2) = (F(2)−F(1.5)) / (1−F(1.5)) = 37/64."
        },
        {
          id: "d3-t2",
          title: "Continuous Expectation, Variance & E[g(X)]",
          minutes: 45,
          module: "m3",
          tag: "Core Numerical",
          highYield: true,
          source: "Tutorial 3 (Ch 7)",
          formula: "\\mathbb{E}[X]=\\int_{-\\infty}^{\\infty} x f(x)\\,dx, \\quad \\mathbb{E}[g(X)]=\\int_{-\\infty}^{\\infty} g(x)f(x)\\,dx, \\quad \\text{Var}(X)=\\mathbb{E}[X^2]-(\\mathbb{E}[X])^2",
          notes: "Linearity: E[aX+b] = aE[X]+b, Var(aX+b) = a²Var(X). Always check if improper integrals converge!",
          example: "CIE 1 Q9: f(x)=2x on [0,1] ⇒ E[X]=∫₀¹ 2x² dx = 2/3, E[X²]=∫₀¹ 2x³ dx = 1/2 ⇒ Var(X) = 1/2 − 4/9 = 1/18."
        },
        {
          id: "d3-t3",
          title: "Uniform, Normal, Exponential & Gamma Densities",
          minutes: 35,
          module: "m3",
          tag: "Syllabus Core",
          highYield: true,
          source: "Syllabus Mod 3 + Ch 7/13",
          formula: "\\text{Exp}(\\lambda): f(x)=\\lambda e^{-\\lambda x} \\;(\\mu=\\tfrac{1}{\\lambda}, \\sigma^2=\\tfrac{1}{\\lambda^2}); \\quad \\text{Normal}: Z=\\frac{X-\\mu}{\\sigma}",
          notes: "Uniform[a,b]: f=1/(b−a), μ=(a+b)/2, σ²=(b−a)²/12. Exponential: memoryless P(X>s+t|X>s)=P(X>t). Gamma(α,λ): f(x)=λ^α x^{α−1} e^{−λx}/Γ(α), μ=α/λ, σ²=α/λ².",
          example: "Bus waiting U(0,4): P(1<X<3) = (3−1)/(4−0) = 1/2."
        },
        {
          id: "d3-t4",
          title: "Chebyshev's Inequality (Upper & Lower Bounds)",
          minutes: 35,
          module: "m4",
          tag: "Guaranteed 5-Mark",
          highYield: true,
          source: "Tutorial 6 + CIE 2",
          formula: "P(|X-\\mu| \\ge k) \\le \\frac{\\sigma^2}{k^2}, \\qquad P(|X-\\mu| < k) \\ge 1 - \\frac{\\sigma^2}{k^2}",
          notes: "Appeared 3 TIMES in CIE 2 (Q8, Q9, Q10)! Convert interval (a, b) around μ into |X−μ| < k. Watch whether question gives σ (std dev) or σ² (variance)!",
          example: "CIE 2 Q9: μ=25, Var=25 ⇒ P(18 < X < 32) = P(|X−25| < 7) ≥ 1 − 25/49 = 24/49 ≈ 48.98%."
        },
        {
          id: "d3-t5",
          title: "Moment Generating Functions (MGF) Definition & Moments",
          minutes: 45,
          module: "m4",
          tag: "Core + Theory",
          highYield: true,
          source: "Tutorial 7 & Tutorial 7a",
          formula: "M_X(t)=\\mathbb{E}[e^{tX}], \\quad \\mathbb{E}[X^n]=M_X^{(n)}(0), \\quad M_{aX+b}(t)=e^{bt}M_X(at)",
          notes: "Discrete: ∑ e^{tx}p(x). Continuous: ∫ e^{tx}f(x)dx. Moments: 1st=Mean, 2nd=Variance link, 3rd=Skewness, 4th=Kurtosis. Uniqueness + Sum of independent RVs: M_{X+Y}(t) = M_X(t)M_Y(t).",
          example: "Ex 13.9: If M(t)=e^{3(e^t−1)}, match to Pois(λ) ⇒ λ=3 ⇒ P(X=0)=e⁻³."
        },
        {
          id: "d3-t6",
          title: "Day 3 Formula & Theory Recall",
          minutes: 20,
          module: "m4",
          tag: "Revision",
          highYield: false,
          source: "Formula Sheet",
          formula: "M_{\\text{Exp}}(t)=\\frac{\\lambda}{\\lambda-t} \\;(t<\\lambda), \\quad M_{\\mathcal{N}}(t)=e^{\\mu t + \\frac{1}{2}\\sigma^2 t^2}",
          notes: "Recite MGFs of Bernoulli, Binomial, Poisson, Geometric, Exponential, Normal, plus Chebyshev two-sided bounds without peeking.",
          example: "Ex 13.3: M(t)=(1−2500t)⁻⁴ ⇒ M'(0)=10000, M''(0)=125000000 ⇒ SD=5000."
        }
      ]
    },
    {
      id: "day4",
      dayNum: 4,
      dateLabel: "MON 7 DEC",
      timeSlot: "4 Hours",
      title: "Joint Distributions & Final Prep",
      subtitle: "Bivariate PMF/PDF, Marginals, Covariance, Correlation & CIE Prep",
      color: "#10b981",
      accent: "#ecfdf5",
      pdfs: [
        { name: "Tutorial 5_ Joint Probability Distribution.pdf", status: "FULL" },
        { name: "Practice Questions of Joint Probability Distribution.pdf", status: "FULL" },
        { name: "Tutorial 8_Expectation.pdf (Finish)", status: "FULL" },
        { name: "Tutorial 3_ Continious Distribution.pdf (Finish)", status: "FULL" },
        { name: "CIE_Probability_Theory_Answer_Scheme_Final.pdf + CIE 2", status: "SELECTED" }
      ],
      note: "Joint Distributions + Marginals + Independence were HUGE in CIE 2 (Q4–Q7). Master both discrete tables and double integrals!",
      topics: [
        {
          id: "d4-t1",
          title: "Joint PMF/PDF & Marginal Distributions",
          minutes: 60,
          module: "m5",
          tag: "Guaranteed 5-Mark",
          highYield: true,
          source: "Tutorial 5 + CIE 2 Q4-Q7",
          formula: "p_X(x)=\\sum_y p(x,y), \\quad f_X(x)=\\int_{-\\infty}^{\\infty} f(x,y)\\,dy, \\quad \\iint f(x,y)\\,dx\\,dy=1",
          notes: "Discrete: sum across row for P_X(x), sum down column for P_Y(y). Continuous: integrate out the OTHER variable! Be super careful with integration limits (especially triangular regions 0 < x < y < 1).",
          example: "CIE 2 Q6: f(x,y)=(3/11)(x+y²) on 0≤x≤1, 0≤y≤2 ⇒ f_X(x)=∫₀² (3/11)(x+y²)dy = (6x+8)/11."
        },
        {
          id: "d4-t2",
          title: "Independence & Conditional Distributions / Expectations",
          minutes: 45,
          module: "m5",
          tag: "Core Numerical",
          highYield: true,
          source: "Tutorial 5 + Tutorial 8",
          formula: "f_{X\\mid Y}(x\\mid y)=\\frac{f_{X,Y}(x,y)}{f_Y(y)}, \\quad \\text{Indep} \\iff f(x,y)=f_X(x)f_Y(y) \\;\\forall x,y",
          notes: "Must hold for EVERY (x,y) pair (and rectangular support)! Conditional expectation E[X|Y=y] = ∫ x f_{X|Y}(x|y) dx. Also check Var(X|Y=y) = E[X²|Y=y] − (E[X|Y=y])².",
          example: "If P(X=2,Y=2)=1/6 but P_X(2)P_Y(2)=3/16 ≠ 1/6, X and Y are NOT independent."
        },
        {
          id: "d4-t3",
          title: "Covariance, Correlation & Variance of Sums",
          minutes: 40,
          module: "m5",
          tag: "High-Yield Numerical",
          highYield: true,
          source: "Tutorial 8 (Ch 12)",
          formula: "\\text{Cov}(X,Y)=\\mathbb{E}[XY]-\\mathbb{E}[X]\\mathbb{E}[Y], \\quad \\rho=\\frac{\\text{Cov}(X,Y)}{\\sigma_X\\sigma_Y}, \\quad \\text{Var}(aX+bY)=a^2\\text{Var}(X)+b^2\\text{Var}(Y)+2ab\\text{Cov}(X,Y)",
          notes: "−1 ≤ ρ ≤ 1. Independent ⇒ Cov=0 & ρ=0 (converse NOT always true!). If uncorrelated, Var(X+Y)=Var(X)+Var(Y). E[X+Y]=E[X]+E[Y] ALWAYS holds.",
          example: "Ch 12 Ex 12.1: Joint table gives E[XY]=0.2, E[X]=0.5, E[Y]=0.7 ⇒ Cov = 0.2 − 0.35 = −0.15, ρ ≈ −0.6547."
        },
        {
          id: "d4-t4",
          title: "Finish Remaining Tutorial 3 & Tutorial 8 Problems",
          minutes: 35,
          module: "m3",
          tag: "Completion",
          highYield: false,
          source: "Tutorial 3 & Tutorial 8",
          formula: "\\mathbb{E}[h(X,Y)] = \\iint h(x,y)f(x,y)\\,dx\\,dy",
          notes: "Wrap up remaining continuous distribution exercises (7.4–7.9) and bivariate expectation/covariance problems (12.2–12.3).",
          example: "Ex 12.3: Independent X~N(1,9), Y~Exp(2) ⇒ E[(X−1)²Y] = E[(X−1)²]E[Y] = Var(X)·(1/λ) = 9/2 = 4.5."
        },
        {
          id: "d4-t5",
          title: "Mixed Numericals Across CIE 1, CIE 2 & Practice PDFs",
          minutes: 40,
          module: "m5",
          tag: "Exam Simulation",
          highYield: true,
          source: "CIE 1 + CIE 2 + Practice PDFs",
          formula: "\\text{Identify Dist} \\to \\text{Write Formula} \\to \\text{Substitute} \\to \\text{Simplify}",
          notes: "Practice identifying the right distribution/theorem immediately without hints: Bayes vs Binomial vs Poisson vs Geometric vs Continuous PDF vs Joint vs Chebyshev.",
          example: "Solve all 10 questions of CIE 2 in under 35 minutes cleanly."
        },
        {
          id: "d4-t6",
          title: "1 Timed 5-Mark Theory Answer Practice",
          minutes: 20,
          module: "m4",
          tag: "5-Mark Theory",
          highYield: true,
          source: "SEE Pattern Prep",
          formula: "\\text{Definition} + \\text{Conditions} + \\text{Formula} + \\text{CS Application / Example}",
          notes: "SEE has theory + numericals (5 marks each subpart). Write clean 5-mark answers for: (1) Geometric conditions & PMF, (2) Chebyshev + WLLN, (3) MGF properties & CS apps (Tutorial 7a), (4) Axioms & Bayes.",
          example: "Tutorial 7a CS apps: Randomized algorithms (Quicksort), Bloom filters/sketches, Queuing theory, ML moment matching, PRNG testing."
        }
      ]
    },
    {
      id: "day5",
      dayNum: 5,
      dateLabel: "TUE 8 DEC",
      timeSlot: "Exam Day • 30–45 Min",
      title: "Final Revision Only",
      subtitle: "Formula Sheet Sweep & 50-Mark SEE Exam Strategy",
      color: "#f59e0b",
      accent: "#fffbeb",
      pdfs: [
        { name: "Formula Sheet (In-App Cheat Sheet)", status: "FULL" }
      ],
      note: "NO NEW TOPICS on Exam Day! Calm, confident revision + clean presentation in exam.",
      topics: [
        {
          id: "d5-t1",
          title: "Revise Definitions & Formula Sheet (All 5 Modules)",
          minutes: 25,
          module: "m1",
          tag: "Final Polish",
          highYield: true,
          source: "All Modules",
          formula: "\\text{Bayes} + \\text{Bern/Binom/Pois/Geo} + \\text{PDF/CDF} + \\text{Joint/Cov} + \\text{Chebyshev/MGF}",
          notes: "Skim every formula card in this app: Probability, Conditional, Bayes, Bernoulli/Binomial/Poisson/Geometric, PDF/CDF, Expectation/Variance, Joint Marginals, Independence, Covariance/Correlation, Chebyshev, MGF.",
          example: "Check sign & boundary details: (1−p)^{k−1}p (starts at k=1), Var=E[X²]−(E[X])², Chebyshev ≥ vs <."
        },
        {
          id: "d5-t2",
          title: "Exam Strategy Check: Attempt All 5 Questions (5×2×5 = 50 Marks)",
          minutes: 10,
          module: "m4",
          tag: "Exam Strategy",
          highYield: true,
          source: "SEE Paper Pattern",
          formula: "\\text{5 Questions} \\times 2 \\text{ Subparts} \\times 5 \\text{ Marks} = 50 \\text{ Marks}",
          notes: "1. Attempt all 5 questions (never leave blank!). 2. Prepare both theory & numericals. 3. In every answer: show Formula → Substitution → Steps → Final Result with units. 4. Manage time (~15–18 min per main question).",
          example: "Even if stuck on arithmetic, writing the exact formula + substitution earns strong partial marks!"
        }
      ]
    }
  ],

  // Complete Official Syllabus Modules (CS3803 - 30L + 15T = 45 Hours)
  modules: [
    {
      id: "m1",
      num: 1,
      title: "Module 1: Probability Basics",
      hours: "04 Hours",
      color: "#6366f1",
      description: "Probability spaces, sample space, relative frequency, conditional probability, Bayes' Theorem, independence of events.",
      subtopics: [
        { id: "s1-1", name: "Probability Spaces & Axioms of Probability", gap: false, formula: "0\\le P(E)\\le 1, \\; P(S)=1, \\; P(\\bigcup E_i)=\\sum P(E_i)", note: "Kolmogorov's 3 axioms; complements, union rule P(A∪B)=P(A)+P(B)−P(A∩B)." },
        { id: "s1-2", name: "Sample Space & Events (Complement, AND/OR)", gap: false, formula: "S = \\{\\omega\\}, \\quad P(A^c)=1-P(A)", note: "Finite equally likely outcomes: P(A) = |A|/|S|." },
        { id: "s1-3", name: "Relative Frequency Interpretation", gap: true, formula: "P(E) = \\lim_{n\\to\\infty} \\frac{n_E}{n}", note: "Empirical/frequentist definition of probability as long-run proportion of successes in repeated trials." },
        { id: "s1-4", name: "Conditional Probability & Multiplication Rule", gap: false, formula: "P(A\\mid B)=\\frac{P(A\\cap B)}{P(B)}", note: "Defined for P(B)>0. Multiplication rule: P(A∩B)=P(A|B)P(B)." },
        { id: "s1-5", name: "Law of Total Probability & Partition of S", gap: false, formula: "P(B)=\\sum_{i=1}^n P(B\\mid A_i)P(A_i)", note: "A₁,...,Aₙ are pairwise disjoint, non-empty, and union to S." },
        { id: "s1-6", name: "Bayes' Theorem (Special & Generalized)", gap: false, formula: "P(A_j\\mid B)=\\frac{P(B\\mid A_j)P(A_j)}{\\sum_i P(B\\mid A_i)P(A_i)}", note: "Updates prior P(Aⱼ) to posterior P(Aⱼ|B) given observed evidence B." },
        { id: "s1-7", name: "Independence of Events", gap: false, formula: "P(A\\cap B)=P(A)P(B) \\iff P(A\\mid B)=P(A)", note: "If A,B independent then Aᶜ,Bᶜ are independent. Pairwise vs mutual independence." }
      ]
    },
    {
      id: "m2",
      num: 2,
      title: "Module 2: Discrete Distributions",
      hours: "08 Hours",
      color: "#ec4899",
      description: "Discrete RVs, Bernoulli, Geometric, Binomial, Simple Random Walk (1D), Distribution of Fortune, Gambler's Ruin, Multinomial, Poisson & Poisson Approximation.",
      subtopics: [
        { id: "s2-1", name: "Discrete Random Variables & PMF / CDF", gap: false, formula: "\\sum_x p(x) = 1, \\quad F(x)=\\sum_{t\\le x}p(t)", note: "Maps outcomes ω ∈ S to discrete numerical values; p(x) ≥ 0." },
        { id: "s2-2", name: "Bernoulli Trials & Bernoulli Distribution", gap: false, formula: "P(X=1)=p, \\; P(X=0)=1-p, \\; \\mathbb{E}[X]=p, \\; \\text{Var}(X)=p(1-p)", note: "Building block for Binomial and Geometric distributions." },
        { id: "s2-3", name: "Geometric Distribution (First Success)", gap: false, formula: "P(X=k)=(1-p)^{k-1}p, \\; \\mathbb{E}[X]=\\frac{1}{p}, \\; \\text{Var}(X)=\\frac{1-p}{p^2}", note: "3 key conditions: independent trials, 2 outcomes, constant p. Memoryless!" },
        { id: "s2-4", name: "Binomial Distribution", gap: false, formula: "P(X=k)=\\binom{n}{k}p^k(1-p)^{n-k}, \\; \\mu=np, \\; \\sigma^2=np(1-p)", note: "Number of successes in n independent Bernoulli(p) trials." },
        { id: "s2-5", name: "Poisson Distribution", gap: false, formula: "P(X=k)=e^{-\\lambda}\\frac{\\lambda^k}{k!}, \\; \\mathbb{E}[X]=\\text{Var}(X)=\\lambda", note: "Models count of rare events occurring at average rate λ." },
        { id: "s2-6", name: "Poisson Approximation to Binomial", gap: false, formula: "n\\to\\infty,\\; p_n\\to 0,\\; np_n\\to\\lambda \\implies \\text{Binom}(n,p_n)\\approx\\text{Pois}(\\lambda)", note: "Good approximation when n ≥ 20 and p ≤ 0.05 (or np ≤ 5)." },
        { id: "s2-7", name: "Simple Random Walk (1D) & Distribution of the Fortune", gap: true, formula: "S_n = S_0 + \\sum_{i=1}^n X_i, \\; X_i\\in\\{+1,-1\\}; \\quad P(S_n=k)=\\binom{n}{\\frac{n+k}{2}}p^{\\frac{n+k}{2}}q^{\\frac{n-k}{2}}", note: "Gap Topic: At step n, if k=2j−n (j up-steps), E[Sₙ]=n(p−q), Var(Sₙ)=4npq. For fair walk (p=1/2), E[Sₙ]=0, Var(Sₙ)=n." },
        { id: "s2-8", name: "Gambler's Ruin Problem", gap: true, formula: "P(\\text{reach }N\\mid i)=\\begin{cases} i/N & p=1/2 \\\\ \\frac{1-(q/p)^i}{1-(q/p)^N} & p\\neq 1/2 \\end{cases}", note: "Gap Topic (also in Ch 4 Ex 4.8!): Start with $i, win $1 with prob p, lose $1 with prob q=1−p, absorb at 0 or N." },
        { id: "s2-9", name: "Multinomial Distribution", gap: true, formula: "P(X_1=k_1,\\dots,X_r=k_r)=\\frac{n!}{k_1!\\cdots k_r!}p_1^{k_1}\\cdots p_r^{k_r}", note: "Gap Topic: Generalizes Binomial to r > 2 categories per trial (∑kᵢ=n, ∑pᵢ=1). Marginal Xᵢ ~ Binom(n, pᵢ), Cov(Xᵢ,Xⱼ) = −npᵢpⱼ." },
        { id: "s2-10", name: "Negative Binomial & Hypergeometric (Ch 6 Extras)", gap: false, formula: "\\text{NBin}: \\binom{k-1}{r-1}p^r(1-p)^{k-r}; \\quad \\text{Hyp}: \\frac{\\binom{m}{k}\\binom{N-m}{n-k}}{\\binom{N}{n}}", note: "Included in Tutorial 2 PDF! NBin = trials until r-th success; Hyp = sampling without replacement." }
      ]
    },
    {
      id: "m3",
      num: 3,
      title: "Module 3: Continuous Distributions",
      hours: "06 Hours",
      color: "#8b5cf6",
      description: "Continuous random variables, properties, CDF & PDF, Uniform, Normal, Exponential, and Gamma densities.",
      subtopics: [
        { id: "s3-1", name: "Continuous RV Properties & PDF f(x)", gap: false, formula: "f(x)\\ge 0, \\quad \\int_{-\\infty}^\\infty f(x)\\,dx=1, \\quad P(X=a)=0", note: "Probability = area under density curve: P(a ≤ X ≤ b) = ∫ₐᵇ f(x)dx." },
        { id: "s3-2", name: "Cumulative Distribution Function (CDF) F(x)", gap: false, formula: "F(x)=P(X\\le x)=\\int_{-\\infty}^x f(t)\\,dt, \\quad f(x)=F'(x)", note: "F is non-decreasing, F(−∞)=0, F(+∞)=1." },
        { id: "s3-3", name: "Uniform Distribution U(a, b)", gap: false, formula: "f(x)=\\frac{1}{b-a} \\;(a\\le x\\le b), \\quad \\mu=\\frac{a+b}{2}, \\quad \\sigma^2=\\frac{(b-a)^2}{12}", note: "Equal density over interval [a,b]. P(c<X<d) = (d−c)/(b−a)." },
        { id: "s3-4", name: "Normal (Gaussian) Distribution N(μ, σ²)", gap: true, formula: "f(x)=\\frac{1}{\\sigma\\sqrt{2\\pi}}e^{-\\frac{(x-\\mu)^2}{2\\sigma^2}}, \\quad Z=\\frac{X-\\mu}{\\sigma}\\sim\\mathcal{N}(0,1)", note: "Gap Topic: Bell-shaped symmetric curve. 68–95–99.7 empirical rule! Linear combo of independent Normals is Normal." },
        { id: "s3-5", name: "Exponential Distribution Exp(λ)", gap: true, formula: "f(x)=\\lambda e^{-\\lambda x}\\;(x\\ge 0), \\; F(x)=1-e^{-\\lambda x}, \\; \\mu=\\frac{1}{\\lambda}, \\; \\sigma^2=\\frac{1}{\\lambda^2}", note: "Gap Topic: Time between Poisson events. Memoryless property: P(X > s+t | X > s) = P(X > t)." },
        { id: "s3-6", name: "Gamma Distribution Γ(α, λ)", gap: true, formula: "f(x)=\\frac{\\lambda^\\alpha}{\\Gamma(\\alpha)}x^{\\alpha-1}e^{-\\lambda x}\\;(x>0), \\quad \\mu=\\frac{\\alpha}{\\lambda}, \\; \\sigma^2=\\frac{\\alpha}{\\lambda^2}", note: "Gap Topic: Wait time for α Poisson arrivals. Γ(n)=(n−1)! for integer n. Special case α=1 is Exp(λ)." }
      ]
    },
    {
      id: "m4",
      num: 4,
      title: "Module 4: Expectation, Moments, MGF & Chebyshev",
      hours: "04 Hours",
      color: "#06b6d4",
      description: "Expectation of RVs, variance and higher moments, moment generating functions, Chebyshev's Inequality.",
      subtopics: [
        { id: "s4-1", name: "Expectation & Variance (Discrete + Continuous)", gap: false, formula: "\\mathbb{E}[X]=\\int xf(x)\\,dx, \\quad \\text{Var}(X)=\\mathbb{E}[(X-\\mu)^2]=\\mathbb{E}[X^2]-(\\mathbb{E}[X])^2", note: "Linearity: E[aX+b]=aE[X]+b; Scaling: Var(aX+b)=a²Var(X)." },
        { id: "s4-2", name: "Higher Moments: Skewness & Kurtosis", gap: true, formula: "\\mu_r'=\\mathbb{E}[X^r], \\; \\text{Skew}=\\frac{\\mathbb{E}[(X-\\mu)^3]}{\\sigma^3}, \\; \\text{Kurt}=\\frac{\\mathbb{E}[(X-\\mu)^4]}{\\sigma^4}", note: "From Tutorial 7a: 1st moment=Mean, 2nd=Variance, 3rd=Skewness (asymmetry), 4th=Kurtosis (tail heaviness)." },
        { id: "s4-3", name: "Moment Generating Function (MGF) Definition & Properties", gap: false, formula: "M_X(t)=\\mathbb{E}[e^{tX}], \\quad \\mathbb{E}[X^n]=M_X^{(n)}(0)", note: "M_{aX+b}(t)=e^{bt}M_X(at). Uniqueness: equal MGFs on an interval ⇒ same distribution!" },
        { id: "s4-4", name: "MGF of Sums of Independent RVs & Joint MGF", gap: false, formula: "M_{X+Y}(t)=M_X(t)M_Y(t), \\quad M_{X,Y}(s,t)=\\mathbb{E}[e^{sX+tY}]", note: "Proves sum of indep Poissons is Poisson(λ₁+λ₂) and sum of indep Normals is Normal(μ₁+μ₂, σ₁²+σ₂²)." },
        { id: "s4-5", name: "Chebyshev's Inequality & Weak Law of Large Numbers", gap: false, formula: "P(|X-\\mu|\\ge k)\\le \\frac{\\sigma^2}{k^2} \\iff P(|X-\\mu|\\ge k\\sigma)\\le \\frac{1}{k^2}", note: "Works for ANY distribution with finite mean & variance! Used to prove Chebyshev's Weak Law of Large Numbers." }
      ]
    },
    {
      id: "m5",
      num: 5,
      title: "Module 5: Joint Distributions",
      hours: "08 Hours",
      color: "#10b981",
      description: "Bivariate distributions & properties, sums of independent RVs, variance of a sum, correlation coefficient, independent RVs, conditional densities & expectations.",
      subtopics: [
        { id: "s5-1", name: "Bivariate Discrete & Continuous Joint Distributions", gap: false, formula: "\\sum\\sum p(x,y)=1, \\quad \\int_{-\\infty}^\\infty\\int_{-\\infty}^\\infty f(x,y)\\,dx\\,dy=1", note: "Event probability P((X,Y) ∈ A) = sum or double integral over region A." },
        { id: "s5-2", name: "Marginal PMFs & Marginal PDFs", gap: false, formula: "p_X(x)=\\sum_y p(x,y), \\quad f_X(x)=\\int_{-\\infty}^\\infty f(x,y)\\,dy", note: "Integrate/sum over ALL values of the unwanted variable (watch variable limits!)." },
        { id: "s5-3", name: "Independent Random Variables", gap: false, formula: "f_{X,Y}(x,y)=f_X(x)f_Y(y) \\;\\forall (x,y), \\quad \\mathbb{E}[h(X)k(Y)]=\\mathbb{E}[h(X)]\\mathbb{E}[k(Y)]", note: "Also true for discrete: p_{X,Y}(x,y) = p_X(x)p_Y(y) for every cell in the table." },
        { id: "s5-4", name: "Sums of Independent RVs & Variance of a Sum", gap: false, formula: "\\text{Var}(X+Y)=\\text{Var}(X)+\\text{Var}(Y)+2\\text{Cov}(X,Y)", note: "If independent (or uncorrelated), Cov(X,Y)=0 so Var(X+Y)=Var(X)+Var(Y). General: Var(∑aᵢXᵢ) = ∑aᵢ²Var(Xᵢ) + 2∑_{i<j}aᵢaⱼCov(Xᵢ,Xⱼ)." },
        { id: "s5-5", name: "Covariance & Correlation Coefficient", gap: false, formula: "\\text{Cov}(X,Y)=\\mathbb{E}[XY]-\\mathbb{E}[X]\\mathbb{E}[Y], \\quad \\rho(X,Y)=\\frac{\\text{Cov}(X,Y)}{\\sqrt{\\text{Var}(X)\\text{Var}(Y)}}", note: "−1 ≤ ρ ≤ 1. ρ>0 positively correlated, ρ<0 negatively correlated, ρ=0 uncorrelated. |ρ|=1 ⇒ linear relation Y=aX+b." },
        { id: "s5-6", name: "Conditional Densities & Conditional Expectations (Bayes' Rule)", gap: true, formula: "f_{X\\mid Y}(x\\mid y)=\\frac{f_{X,Y}(x,y)}{f_Y(y)}, \\quad \\mathbb{E}[X\\mid Y=y]=\\int x\\,f_{X\\mid Y}(x\\mid y)\\,dx", note: "Bayes' rule for densities: f_{Y|X}(y|x) = f_{X|Y}(x|y)f_Y(y) / f_X(x). E[X|Y] is a random variable; Tower property E[E[X|Y]] = E[X]." }
      ]
    }
  ],

  // All 17 PDFs in Probability_Theory.zip
  filesChecklist: [
    { id: "f1", name: "1 Conditional Probability.pdf", day: "Day 1", plannedStatus: "FULL", category: "Notes", desc: "Ch 4: Conditional prob, multiplication rule, Monty Hall, Gambler's ruin, Ex 4.1–4.12" },
    { id: "f2", name: "2 Bayes Theorem and Law of Total Probability.pdf", day: "Day 1", plannedStatus: "FULL", category: "Notes", desc: "HELM 35.4: Partition of S, Total Probability, Bayes' Theorem, Ex 13–14 & 9 Exercises" },
    { id: "f3", name: "Questions done in Class.pdf", day: "Day 1", plannedStatus: "PARTIAL", category: "Class Slides", desc: "132-slide master class deck covering Prob Basics, Tut 2, 3, 4, 5, 6, 7a, 8" },
    { id: "f4", name: "Tutorial 2_ Binomial Distribution, Possions distribution, Bernaulli.pdf", day: "Day 2", plannedStatus: "FULL", category: "Tutorial", desc: "Ch 6: Bern(p), Binom(n,p), Pois(λ), Poisson approx, Geo, NBin, Hyp, Ex 6.1–6.14" },
    { id: "f5", name: "Tutorial 4_Geometric Distribution.pdf", day: "Day 2", plannedStatus: "FULL", category: "Tutorial", desc: "3 conditions, PMF, CDF, Mean, Variance, SD, Problems 1–4" },
    { id: "f6", name: "Practice Questions of Geometric Distribution.pdf", day: "Day 2", plannedStatus: "FULL", category: "Practice", desc: "11 targeted Geometric distribution practice problems" },
    { id: "f7", name: "Tutorial 3_ Continious Distribution.pdf", day: "Day 3 → 4", plannedStatus: "HALF→FULL", category: "Tutorial", desc: "Ch 7: PDF, CDF, E[X], E[g(X)], Uniform, Ex 7.1–7.9 + solutions" },
    { id: "f8", name: "Tutorial 6_Chebyshevs Inequality.pdf", day: "Day 3", plannedStatus: "FULL", category: "Tutorial", desc: "Chebyshev's inequality, WLLN, Income/Height/Bounds Examples 1–4 + practice" },
    { id: "f9", name: "Tutorial 7a.pdf", day: "Day 3", plannedStatus: "FULL REVIEW", category: "Tutorial", desc: "MGF moments (1st–4th), common MGF table, properties, CS applications + Ex 13.1–13.5" },
    { id: "f10", name: "Tutorial 7_Moment Generating Functions.pdf", day: "Day 3", plannedStatus: "PARTIAL", category: "Tutorial", desc: "Ch 13: MGF derivations (Bern, Binom, Pois, Exp, Normal), Joint MGF, Ex 13.1–13.6" },
    { id: "f11", name: "Tutorial 5_ Joint Probability Distribution.pdf", day: "Day 4", plannedStatus: "FULL", category: "Tutorial", desc: "Discrete Joint PMF, Marginals, Conditional, Independence, Continuous Joint PDF & 3D" },
    { id: "f12", name: "Practice Questions of Joint Probability Distribution.pdf", day: "Day 4", plannedStatus: "FULL", category: "Practice", desc: "Joint PMF tables & double-integral marginal PDF practice problems" },
    { id: "f13", name: "Tutorial 8_Expectation.pdf", day: "Day 3 → 4", plannedStatus: "PARTIAL→FULL", category: "Tutorial", desc: "Ch 12: E[g(X,Y)], Cov(X,Y), Var(aX+bY), Correlation ρ(X,Y), Conditional E[X|Y]" },
    { id: "f14", name: "CIE_Probability_Theory_Question_Paper_Final.pdf", day: "Day 4", plannedStatus: "SELECTED", category: "Exam Paper", desc: "CIE 1 Question Paper (20 Marks: 5 MCQs + 5 NATs)" },
    { id: "f15", name: "CIE_Probability_Theory_Answer_Scheme_Final.pdf", day: "Day 4", plannedStatus: "SELECTED", category: "Exam Paper", desc: "CIE 1 Official Answer Scheme with step-by-step mark split" },
    { id: "f16", name: "CS3803_Probability Theory_CIE_2_Answer.pdf", day: "Day 4", plannedStatus: "SELECTED", category: "Exam Paper", desc: "CIE 2 Answer Scheme (25 Marks: 10×2.5 — Geometric, Joint, Chebyshev) — Same pattern as SEE!" },
    { id: "f17", name: "probability sem 5 Syllabus.pdf", day: "Ref", plannedStatus: "REF", category: "Syllabus", desc: "Official RV University CS3803 B.Sc(H) Sem V Syllabus (5 Modules, 45 Hours)" }
  ],

  // Interactive Practice Questions (from CIE 1, CIE 2, and Tutorials)
  practiceQuestions: [
    {
      id: "pq1",
      source: "CIE 1 Q1 (Mod 1)",
      topic: "Conditional Probability",
      question: "Two fair dice are rolled. Let A be the event that the sum is 7, and B be the event that at least one die shows 6. Find P(A | B).",
      options: ["1/6", "2/11", "1/11", "7/36"],
      answerIndex: 1,
      solution: "B has 11 outcomes: {(6,1)..(6,6),(1,6)..(5,6)}. Outcomes in A∩B (sum=7 AND at least one 6) are {(1,6),(6,1)} (2 outcomes). So P(A|B) = (2/36)/(11/36) = 2/11."
    },
    {
      id: "pq2",
      source: "CIE 1 Q6 (Mod 1)",
      topic: "Bayes' Theorem",
      question: "Two boxes are chosen with equal probability. Box 1 has 1 green and 1 red ball; Box 2 has 2 green and 3 red balls. A green ball is drawn. Find P(Box 1 | Green).",
      options: ["1/2", "4/9", "5/9", "2/5"],
      answerIndex: 2,
      solution: "P(B₁)=P(B₂)=1/2, P(G|B₁)=1/2, P(G|B₂)=2/5. By Bayes: P(B₁|G) = [(1/2)(1/2)] / [(1/2)(1/2) + (2/5)(1/2)] = (1/4)/(9/20) = 5/9."
    },
    {
      id: "pq3",
      source: "CIE 2 Q2 (Mod 2)",
      topic: "Geometric Distribution",
      question: "A laboratory test gives a positive result with probability 0.20 on each independent trial. What is the probability that the FIRST positive result occurs on the 4th trial?",
      options: ["0.1024", "0.2048", "0.0819", "0.4096"],
      answerIndex: 0,
      solution: "X ~ Geometric(0.20). P(X=4) = (1−0.20)³(0.20) = (0.8)³(0.2) = 0.512 × 0.2 = 0.1024 = 64/625."
    },
    {
      id: "pq4",
      source: "CIE 1 Q8 (Mod 2)",
      topic: "Poisson Distribution",
      question: "A help desk receives an average of 2 calls per hour (Poisson). What is the probability of receiving exactly 2 calls in a given hour?",
      options: ["e⁻²", "2e⁻²", "4e⁻²", "1 − 3e⁻²"],
      answerIndex: 1,
      solution: "λ = 2. P(X=2) = e⁻² · (2² / 2!) = e⁻² · (4/2) = 2e⁻²."
    },
    {
      id: "pq5",
      source: "CIE 1 Q10 (Mod 3)",
      topic: "Continuous PDF & CDF",
      question: "X has PDF f(x) = 3/x⁴ for x ≥ 1, and 0 otherwise. Find P(X < 2 | X ≥ 3/2).",
      options: ["19/27", "7/8", "37/64", "27/64"],
      answerIndex: 2,
      solution: "F(x) = ∫₁ˣ 3/t⁴ dt = 1 − 1/x³. P(X ≥ 3/2) = 1 − F(3/2) = 1/(3/2)³ = 8/27. P(3/2 ≤ X < 2) = F(2) − F(3/2) = (7/8) − (19/27) = 37/216. Ratio = (37/216)/(8/27) = 37/64."
    },
    {
      id: "pq6",
      source: "CIE 2 Q8 (Mod 4)",
      topic: "Chebyshev's Inequality",
      question: "Student heights have mean 165 cm and standard deviation 5 cm. Using Chebyshev's inequality, what is the lower bound for the percentage of students between 155 cm and 175 cm?",
      options: ["50%", "75%", "88.9%", "68%"],
      answerIndex: 1,
      solution: "Interval [155, 175] is |X − 165| < 10, so k = 10 and σ = 5 (2 std devs). P(|X − 165| < 10) ≥ 1 − 5²/10² = 1 − 25/100 = 3/4 = 75%."
    },
    {
      id: "pq7",
      source: "Tutorial 7 (Mod 4)",
      topic: "Moment Generating Function",
      question: "Suppose X has MGF m(t) = e^{3(e^t − 1)}. What is P(X = 0)?",
      options: ["e⁻¹", "e⁻³", "3e⁻³", "1 − e⁻³"],
      answerIndex: 1,
      solution: "Match m(t) = e^{λ(e^t−1)} ⇒ X ~ Poisson(λ=3). Therefore P(X=0) = e⁻³ · 3⁰/0! = e⁻³."
    },
    {
      id: "pq8",
      source: "CIE 2 Q6-7 (Mod 5)",
      topic: "Joint Continuous PDF",
      question: "X and Y have joint density f(x,y) = (3/11)(x + y²) for 0 ≤ x ≤ 1, 0 ≤ y ≤ 2. What is the marginal density f_X(x) on [0, 1]?",
      options: ["(3x + 4)/11", "(6x + 8)/11", "(6x + 4)/11", "(3x + 8)/11"],
      answerIndex: 1,
      solution: "f_X(x) = ∫₀² (3/11)(x + y²) dy = (3/11)[xy + y³/3]₀² = (3/11)(2x + 8/3) = (6x + 8)/11."
    }
  ]
};
