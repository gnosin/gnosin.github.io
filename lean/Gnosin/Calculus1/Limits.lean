import Mathlib

/-!
# Όρια: `mathematics/calculus-1/limits`

Οι προτάσεις του κεφαλαίου στη γλώσσα της Lean. Οι γραμμές που αρχίζουν με `>` είναι αυτούσιες από
την αγγλική σελίδα. Τι σημαίνουν τα σύμβολα και τι μένει για άνθρωπο: `lean/README.md`.
-/

open Filter Topology Real

namespace Gnosin

variable {f g h : ℝ → ℝ} {a L M : ℝ}

/-! ## The definition -/

/-- Το `δ` δουλεύει για το `ε`: όπου το `x` απέχει από το `a` λιγότερο από `δ`, χωρίς να είναι το
ίδιο το `a`, το `f x` απέχει από το `L` λιγότερο από `ε`.

> $$ 0<|x-a|<\delta \implies |f(x)-L|<\varepsilon. $$ -/
def Works (f : ℝ → ℝ) (a L ε δ : ℝ) : Prop :=
  ∀ x, 0 < |x - a| ∧ |x - a| < δ → |f x - L| < ε

/-- > Let $f$ be defined on an open interval around $a$, except possibly at $a$ itself. We write
> $$ \lim_{x\to a}f(x)=L $$
> if for every $\varepsilon>0$ there is a $\delta>0$ such that, for every $x$,
> $$ 0<|x-a|<\delta \implies |f(x)-L|<\varepsilon. $$

> $\lim_{x\to a}f(x)=L$ means: for every $\varepsilon>0$ there is a $\delta>0$ with
> $|f(x)-L|<\varepsilon$ whenever $0<|x-a|<\delta$.

Στη Lean κάθε συνάρτηση έχει τιμή παντού: μια διαίρεση με το `0` δίνει `0`. Το όριο δεν επηρεάζεται,
γιατί δεν κοιτάζει το `a`. -/
def HasLimit (f : ℝ → ℝ) (a L : ℝ) : Prop :=
  ∀ ε > 0, ∃ δ > 0, Works f a L ε δ

/-- Ο ορισμός της σελίδας είναι ισοδύναμος με της Mathlib, της βιβλιοθήκης μαθηματικών της Lean. -/
theorem hasLimit_iff : HasLimit f a L ↔ Tendsto f (𝓝[≠] a) (𝓝 L) := by
  simp only [HasLimit, Works, Metric.tendsto_nhdsWithin_nhds, Real.dist_eq, abs_pos, sub_ne_zero,
    Set.mem_compl_iff, Set.mem_singleton_iff, and_imp, ne_eq]

/-- > If one $\delta$ works, every smaller positive one works too. -/
theorem Works.smaller {ε δ δ' : ℝ} (hw : Works f a L ε δ) (hδ : δ' ≤ δ) : Works f a L ε δ' :=
  fun x hx ↦ hw x ⟨hx.1, hx.2.trans_le hδ⟩

/-- Η σελίδα λέει «το όριο». Μπορεί, γιατί δεν υπάρχουν ποτέ δύο διαφορετικά. -/
theorem HasLimit.unique (hL : HasLimit f a L) (hM : HasLimit f a M) : L = M :=
  tendsto_nhds_unique (hasLimit_iff.1 hL) (hasLimit_iff.1 hM)

/-! ## The problem -/

/-- > A side that is wrong by at most $0.04$ m is good enough, because the area then stays between
> $0.96^2=0.9216$ and $1.04^2=1.0816$. -/
theorem workshop (x : ℝ) (hx : |x - 1| ≤ 0.04) :
    0.9216 ≤ x ^ 2 ∧ x ^ 2 ≤ 1.0816 ∧ |x ^ 2 - 1| < 0.1 := by
  obtain ⟨h1, h2⟩ := abs_le.1 hx
  refine ⟨by nlinarith, by nlinarith, abs_lt.2 ⟨by nlinarith, by nlinarith⟩⟩

/-! ## The picture -/

/-- > On this slider it is $0.22$ for $\varepsilon=0.5$ and $0.11$ for $\varepsilon=0.25$.

Ο slider του δ πηγαίνει ανά `0.01`. Το `0.22` δουλεύει και το επόμενο, `0.23`, όχι. Το ίδιο με το
`0.11` και το `0.12`. -/
theorem picture_square :
    Works (fun x ↦ x ^ 2) 1 1 0.5 0.22 ∧ ¬ Works (fun x ↦ x ^ 2) 1 1 0.5 0.23 ∧
    Works (fun x ↦ x ^ 2) 1 1 0.25 0.11 ∧ ¬ Works (fun x ↦ x ^ 2) 1 1 0.25 0.12 := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · rintro x ⟨-, hx⟩
    obtain ⟨h1, h2⟩ := abs_lt.1 hx
    exact abs_lt.2 ⟨by nlinarith, by nlinarith⟩
  · intro hw
    have := abs_lt.1 (hw 1.229 ⟨by norm_num, by norm_num [abs_lt]⟩)
    norm_num at this
  · rintro x ⟨-, hx⟩
    obtain ⟨h1, h2⟩ := abs_lt.1 hx
    exact abs_lt.2 ⟨by nlinarith, by nlinarith⟩
  · intro hw
    have := abs_lt.1 (hw 1.119 ⟨by norm_num, by norm_num [abs_lt]⟩)
    norm_num at this

/-- > For $\sqrt{|x|}$ at $0$, with $L=0$, the largest $\delta$ is $\varepsilon^2$

Το `ε ^ 2` δουλεύει και κανένα μεγαλύτερο δεν δουλεύει. -/
theorem picture_sqrt (ε : ℝ) (hε : ε > 0) :
    Works (fun x ↦ √|x|) 0 0 ε (ε ^ 2) ∧ ∀ δ > ε ^ 2, ¬ Works (fun x ↦ √|x|) 0 0 ε δ := by
  constructor
  · rintro x ⟨-, hx⟩
    rw [sub_zero] at hx ⊢
    rw [abs_of_nonneg (sqrt_nonneg _)]
    exact (sqrt_lt' hε).2 hx
  · intro δ hδ hw
    have h2 : 0 < ε ^ 2 := by positivity
    have := hw (ε ^ 2) ⟨by rw [sub_zero, abs_of_pos h2]; exact h2, by rwa [sub_zero, abs_of_pos h2]⟩
    beta_reduce at this
    rw [sub_zero, abs_of_pos h2, sqrt_sq hε.le, abs_of_pos hε] at this
    exact lt_irrefl _ this

/-- > For every $x\neq 1$ the fraction equals $x+1$ -/
theorem picture_hole (x : ℝ) (hx : x ≠ 1) : (x ^ 2 - 1) / (x - 1) = x + 1 := by
  have : x - 1 ≠ 0 := sub_ne_zero.2 hx
  field_simp
  ring

/-- > so $\delta=\varepsilon$ works. -/
theorem picture_hole_delta (ε : ℝ) : Works (fun x ↦ (x ^ 2 - 1) / (x - 1)) 1 2 ε ε := by
  rintro x ⟨h0, hx⟩
  have h1 : x ≠ 1 := sub_ne_zero.1 (abs_pos.1 h0)
  simp only [picture_hole x h1]
  rwa [show x + 1 - 2 = x - 1 by ring]

/-- > No $\delta$ works for any $\varepsilon$ on the slider.

Ο slider του ε φτάνει ως το `1.5`. Η πρόταση ισχύει για κάθε ε ως και το `2`. -/
theorem picture_jump (ε δ : ℝ) (hε : ε ≤ 2) (hδ : δ > 0) :
    ¬ Works (fun x ↦ |x| / x) 0 1 ε δ := by
  intro hw
  have h1 : |-(δ / 2) - 0| = δ / 2 := by rw [sub_zero, abs_neg, abs_of_pos (by linarith)]
  have := hw (-(δ / 2)) ⟨by rw [h1]; linarith, by rw [h1]; linarith⟩
  have h2 : |-(δ / 2)| / -(δ / 2) = -1 := by
    rw [abs_neg, abs_of_pos (by linarith), div_neg, div_self (by linarith)]
  simp only [h2] at this
  norm_num at this
  linarith

/-! ## A worked example -/

/-- > $$ |x^2-1|=|x-1|\cdot|x+1| $$ -/
theorem square_at_one_factor (x : ℝ) : |x ^ 2 - 1| = |x - 1| * |x + 1| := by
  rw [← abs_mul]
  ring_nf

/-- > Then $|x-1|<1$, so $0<x<2$, and therefore $|x+1|<3$. -/
theorem square_at_one_near (x : ℝ) (hx : |x - 1| < 1) : 0 < x ∧ x < 2 ∧ |x + 1| < 3 := by
  obtain ⟨h1, h2⟩ := abs_lt.1 hx
  exact ⟨by linarith, by linarith, abs_lt.2 ⟨by linarith, by linarith⟩⟩

/-- > $$ |x^2-1|<3\,|x-1|<3\delta $$ -/
theorem square_at_one_bound (δ x : ℝ) (hδ : δ ≤ 1) (hx : 0 < |x - 1| ∧ |x - 1| < δ) :
    |x ^ 2 - 1| < 3 * |x - 1| ∧ 3 * |x - 1| < 3 * δ := by
  have h1 := (square_at_one_near x (hx.2.trans_le hδ)).2.2
  rw [square_at_one_factor]
  exact ⟨by nlinarith [hx.1], by linarith [hx.2]⟩

/-- > $$ \delta=\min\left(1,\frac{\varepsilon}{3}\right), $$ -/
theorem square_at_one_delta (ε : ℝ) : Works (fun x ↦ x ^ 2) 1 1 ε (min 1 (ε / 3)) := by
  intro x hx
  have h1 := square_at_one_bound _ x (min_le_left _ _) hx
  have h2 := min_le_right 1 (ε / 3)
  simp only
  linarith [h1.1, h1.2]

/-- > we show that $\lim_{x\to 1}x^2=1$. -/
theorem square_at_one : HasLimit (fun x ↦ x ^ 2) 1 1 :=
  fun ε hε ↦ ⟨min 1 (ε / 3), by positivity, square_at_one_delta ε⟩

/-- > The picture shows that $0.04$ also works. -/
theorem square_at_one_larger_delta : Works (fun x ↦ x ^ 2) 1 1 0.1 0.04 :=
  fun x hx ↦ (workshop x hx.2.le).2.2

/-! ## Your turn -/

/-- > Take $\delta=\frac{\varepsilon}{3}$. If $0<|x-2|<\delta$, then
> $$ |(3x-1)-5|=3\,|x-2|<3\delta=\varepsilon. $$ -/
theorem line_at_two_delta (ε : ℝ) : Works (fun x ↦ 3 * x - 1) 2 5 ε (ε / 3) := by
  rintro x ⟨-, hx⟩
  simp only
  rw [show 3 * x - 1 - 5 = 3 * (x - 2) by ring, abs_mul, abs_of_pos (by norm_num : (0 : ℝ) < 3)]
  linarith

/-- > Show that $\lim_{x\to 2}(3x-1)=5$. -/
theorem line_at_two : HasLimit (fun x ↦ 3 * x - 1) 2 5 :=
  fun ε hε ↦ ⟨ε / 3, by positivity, line_at_two_delta ε⟩

/-- > If $\delta\le 1$ and $|x-2|<\delta$, then $1<x<3$, so $|x+2|<5$. -/
theorem square_at_two_near (δ x : ℝ) (hδ : δ ≤ 1) (hx : |x - 2| < δ) :
    1 < x ∧ x < 3 ∧ |x + 2| < 5 := by
  obtain ⟨h1, h2⟩ := abs_lt.1 hx
  exact ⟨by linarith, by linarith, abs_lt.2 ⟨by linarith, by linarith⟩⟩

/-- > Take
> $$ \delta=\min\left(1,\frac{\varepsilon}{5}\right). $$
> Then for $0<|x-2|<\delta$ we get $|x^2-4|<5\delta\le\varepsilon$. -/
theorem square_at_two_delta (ε : ℝ) : Works (fun x ↦ x ^ 2) 2 4 ε (min 1 (ε / 5)) := by
  rintro x ⟨h0, hx⟩
  have h1 := (square_at_two_near _ x (min_le_left _ _) hx).2.2
  have h2 := min_le_right 1 (ε / 5)
  simp only
  rw [show x ^ 2 - 4 = (x - 2) * (x + 2) by ring, abs_mul]
  nlinarith

/-- > Show that $\lim_{x\to 2}x^2=4$. -/
theorem square_at_two : HasLimit (fun x ↦ x ^ 2) 2 4 :=
  fun ε hε ↦ ⟨min 1 (ε / 5), by positivity, square_at_two_delta ε⟩

/-! ## When there is no limit: one side at a time -/

/-- > The **limit from the right**, $\lim_{x\to a^+}f(x)$, is defined like the limit, but only for
> $x$ with $a<x<a+\delta$. -/
def HasRightLimit (f : ℝ → ℝ) (a L : ℝ) : Prop :=
  ∀ ε > 0, ∃ δ > 0, ∀ x, a < x ∧ x < a + δ → |f x - L| < ε

/-- > The **limit from the left**, $\lim_{x\to a^-}f(x)$, uses only $x$ with $a-\delta<x<a$. -/
def HasLeftLimit (f : ℝ → ℝ) (a L : ℝ) : Prop :=
  ∀ ε > 0, ∃ δ > 0, ∀ x, a - δ < x ∧ x < a → |f x - L| < ε

/-- Ισοδύναμο με τον ορισμό της Mathlib. -/
theorem hasRightLimit_iff : HasRightLimit f a L ↔ Tendsto f (𝓝[>] a) (𝓝 L) := by
  simp only [HasRightLimit, Metric.tendsto_nhdsWithin_nhds, Real.dist_eq, Set.mem_Ioi]
  refine forall₂_congr fun ε _ ↦ exists_congr fun δ ↦ and_congr_right fun _ ↦
    forall_congr' fun x ↦ ?_
  constructor
  · intro hw h1 h2
    exact hw ⟨h1, by linarith [(abs_lt.1 h2).2]⟩
  · rintro hw ⟨h1, h2⟩
    exact hw h1 (abs_lt.2 ⟨by linarith, by linarith⟩)

/-- Ισοδύναμο με τον ορισμό της Mathlib. -/
theorem hasLeftLimit_iff : HasLeftLimit f a L ↔ Tendsto f (𝓝[<] a) (𝓝 L) := by
  simp only [HasLeftLimit, Metric.tendsto_nhdsWithin_nhds, Real.dist_eq, Set.mem_Iio]
  refine forall₂_congr fun ε _ ↦ exists_congr fun δ ↦ and_congr_right fun _ ↦
    forall_congr' fun x ↦ ?_
  constructor
  · intro hw h1 h2
    exact hw ⟨by linarith [(abs_lt.1 h2).1], h1⟩
  · rintro hw ⟨h1, h2⟩
    exact hw h2 (abs_lt.2 ⟨by linarith, by linarith⟩)

/-- > $$ \lim_{x\to 0^+}\frac{|x|}{x}=1, \qquad \lim_{x\to 0^-}\frac{|x|}{x}=-1. $$ -/
theorem sign_sides :
    HasRightLimit (fun x ↦ |x| / x) 0 1 ∧ HasLeftLimit (fun x ↦ |x| / x) 0 (-1) := by
  constructor <;> refine fun ε hε ↦ ⟨1, one_pos, fun x hx ↦ ?_⟩ <;> simp only
  · rw [abs_of_pos hx.1, div_self hx.1.ne']
    simpa using hε
  · rw [abs_of_neg hx.2, neg_div, div_self hx.2.ne]
    simpa using hε

/-- > $\lim_{x\to a}f(x)=L$ exactly when the limit from the left and the limit from the right both
> exist and both equal $L$.

> The limit exists exactly when the limits from the left and from the right exist and agree.

Η απόδειξη ακολουθεί τη σελίδα: το ίδιο δ για κάθε πλευρά, και το μικρότερο από τα δύο δ για το
αντίστροφο. -/
theorem hasLimit_iff_sides : HasLimit f a L ↔ HasLeftLimit f a L ∧ HasRightLimit f a L := by
  constructor
  · intro hf
    constructor <;> intro ε hε <;> obtain ⟨δ, hδ, hw⟩ := hf ε hε <;>
      refine ⟨δ, hδ, fun x hx ↦ hw x ?_⟩
    · exact ⟨abs_pos.2 (by linarith [hx.2]), abs_lt.2 ⟨by linarith [hx.1], by linarith [hx.2]⟩⟩
    · exact ⟨abs_pos.2 (by linarith [hx.1]), abs_lt.2 ⟨by linarith [hx.1], by linarith [hx.2]⟩⟩
  · rintro ⟨hl, hr⟩ ε hε
    obtain ⟨δ₁, h₁, hl⟩ := hl ε hε
    obtain ⟨δ₂, h₂, hr⟩ := hr ε hε
    refine ⟨min δ₁ δ₂, lt_min h₁ h₂, fun x hx ↦ ?_⟩
    obtain ⟨hx1, hx2⟩ := abs_lt.1 hx.2
    have m1 := min_le_left δ₁ δ₂
    have m2 := min_le_right δ₁ δ₂
    rcases lt_or_gt_of_ne (sub_ne_zero.1 (abs_pos.1 hx.1)) with hlt | hgt
    · exact hl x ⟨by linarith, hlt⟩
    · exact hr x ⟨hgt, by linarith⟩

/-- > So $\frac{|x|}{x}$ has no limit at $0$, because its two sides disagree. Not only $L=1$ fails:
> every $L$ does. -/
theorem sign_no_limit (L : ℝ) : ¬ HasLimit (fun x ↦ |x| / x) 0 L := by
  intro hL
  obtain ⟨hl, hr⟩ := hasLimit_iff_sides.1 hL
  have h1 := tendsto_nhds_unique (hasLeftLimit_iff.1 hl) (hasLeftLimit_iff.1 sign_sides.2)
  have h2 := tendsto_nhds_unique (hasRightLimit_iff.1 hr) (hasRightLimit_iff.1 sign_sides.1)
  linarith

/-! ## Far away: limits at infinity -/

/-- > Let $f$ be defined for all $x$ larger than some number. We write $\lim_{x\to\infty}f(x)=L$ if
> for every $\varepsilon>0$ there is a number $N$ such that, for every $x$ where $f$ is defined,
> $$ x>N \implies |f(x)-L|<\varepsilon. $$ -/
def HasLimitAtInfinity (f : ℝ → ℝ) (L : ℝ) : Prop :=
  ∀ ε > 0, ∃ N, ∀ x, x > N → |f x - L| < ε

/-- > For $x\to-\infty$, $f$ must be defined for all $x$ smaller than some number, and the condition
> is $x<N$. -/
def HasLimitAtNegInfinity (f : ℝ → ℝ) (L : ℝ) : Prop :=
  ∀ ε > 0, ∃ N, ∀ x, x < N → |f x - L| < ε

/-- Ισοδύναμο με τον ορισμό της Mathlib. -/
theorem hasLimitAtInfinity_iff : HasLimitAtInfinity f L ↔ Tendsto f atTop (𝓝 L) := by
  rw [atTop_basis_Ioi.tendsto_iff Metric.nhds_basis_ball]
  simp [HasLimitAtInfinity, Real.dist_eq]

/-- Ισοδύναμο με τον ορισμό της Mathlib. -/
theorem hasLimitAtNegInfinity_iff : HasLimitAtNegInfinity f L ↔ Tendsto f atBot (𝓝 L) := by
  rw [atBot_basis_Iio.tendsto_iff Metric.nhds_basis_ball]
  simp [HasLimitAtNegInfinity, Real.dist_eq]

/-- > given $\varepsilon$, take $N=\frac{1}{\varepsilon}$. If $x>N$, then
> $0<\frac{1}{x}<\varepsilon$. -/
theorem one_div_at_infinity_N (ε : ℝ) (hε : ε > 0) (x : ℝ) (hx : x > 1 / ε) :
    0 < 1 / x ∧ 1 / x < ε := by
  have h0 : 0 < 1 / ε := by positivity
  have hx0 : 0 < x := h0.trans hx
  exact ⟨by positivity, (one_div_lt hx0 hε).2 hx⟩

/-- > $\lim_{x\to\infty}\frac{1}{x}=0$ -/
theorem one_div_at_infinity : HasLimitAtInfinity (fun x ↦ 1 / x) 0 := by
  refine fun ε hε ↦ ⟨1 / ε, fun x hx ↦ ?_⟩
  obtain ⟨h1, h2⟩ := one_div_at_infinity_N ε hε x hx
  simp only
  rwa [sub_zero, abs_of_pos h1]

/-- > The rules of the next section hold for limits at infinity too. -/
theorem rules_at_infinity (c : ℝ) (hf : HasLimitAtInfinity f L) (hg : HasLimitAtInfinity g M) :
    HasLimitAtInfinity (fun x ↦ f x + g x) (L + M) ∧
    HasLimitAtInfinity (fun x ↦ f x - g x) (L - M) ∧
    HasLimitAtInfinity (fun x ↦ c * f x) (c * L) ∧
    HasLimitAtInfinity (fun x ↦ f x * g x) (L * M) ∧
    (M ≠ 0 → HasLimitAtInfinity (fun x ↦ f x / g x) (L / M)) := by
  simp only [hasLimitAtInfinity_iff] at *
  exact ⟨hf.add hg, hf.sub hg, hf.const_mul c, hf.mul hg, fun hM ↦ hf.div hg hM⟩

/-- Οι ίδιοι κανόνες για `x → -∞`. -/
theorem rules_at_neg_infinity (c : ℝ) (hf : HasLimitAtNegInfinity f L)
    (hg : HasLimitAtNegInfinity g M) :
    HasLimitAtNegInfinity (fun x ↦ f x + g x) (L + M) ∧
    HasLimitAtNegInfinity (fun x ↦ f x - g x) (L - M) ∧
    HasLimitAtNegInfinity (fun x ↦ c * f x) (c * L) ∧
    HasLimitAtNegInfinity (fun x ↦ f x * g x) (L * M) ∧
    (M ≠ 0 → HasLimitAtNegInfinity (fun x ↦ f x / g x) (L / M)) := by
  simp only [hasLimitAtNegInfinity_iff] at *
  exact ⟨hf.add hg, hf.sub hg, hf.const_mul c, hf.mul hg, fun hM ↦ hf.div hg hM⟩

/-- > first divide top and bottom by the highest power of $x$ in the bottom: -/
theorem quotient_at_infinity_divided (x : ℝ) (hx : x ≠ 0) :
    (3 * x ^ 2 + x) / (x ^ 2 + 1) = (3 + 1 / x) / (1 + 1 / x ^ 2) := by
  field_simp

/-- > $$ \lim_{x\to\infty}\frac{3x^2+x}{x^2+1}
> =\lim_{x\to\infty}\frac{3+\frac{1}{x}}{1+\frac{1}{x^2}} =3. $$ -/
theorem quotient_at_infinity :
    HasLimitAtInfinity (fun x ↦ (3 * x ^ 2 + x) / (x ^ 2 + 1)) 3 ∧
    HasLimitAtInfinity (fun x ↦ (3 + 1 / x) / (1 + 1 / x ^ 2)) 3 := by
  have h1 : Tendsto (fun x : ℝ ↦ 1 / x) atTop (𝓝 0) := hasLimitAtInfinity_iff.1 one_div_at_infinity
  have h2 : Tendsto (fun x : ℝ ↦ 1 / x ^ 2) atTop (𝓝 0) := by simpa [div_pow] using h1.pow 2
  have h3 : Tendsto (fun x : ℝ ↦ (3 + 1 / x) / (1 + 1 / x ^ 2)) atTop (𝓝 ((3 + 0) / (1 + 0))) :=
    (h1.const_add 3).div (h2.const_add 1) (by norm_num)
  rw [show ((3 : ℝ) + 0) / (1 + 0) = 3 by norm_num] at h3
  refine ⟨hasLimitAtInfinity_iff.2 (h3.congr' ?_), hasLimitAtInfinity_iff.2 h3⟩
  filter_upwards [eventually_ne_atTop 0] with x hx
  exact (quotient_at_infinity_divided x hx).symm

/-! ## Rules for calculating limits -/

/-- > Suppose that $\lim_{x\to a}f(x)=L$ and $\lim_{x\to a}g(x)=M$. Then, as $x\to a$:
> - $f(x)+g(x)\to L+M$

Η απόδειξη ακολουθεί τη σελίδα: `ε / 2` σε κάθε συνάρτηση, το μικρότερο δ, τριγωνική ανισότητα. -/
theorem HasLimit.add (hf : HasLimit f a L) (hg : HasLimit g a M) :
    HasLimit (fun x ↦ f x + g x) a (L + M) := by
  intro ε hε
  obtain ⟨δ₁, h₁, hf⟩ := hf (ε / 2) (by positivity)
  obtain ⟨δ₂, h₂, hg⟩ := hg (ε / 2) (by positivity)
  refine ⟨min δ₁ δ₂, lt_min h₁ h₂, fun x ⟨hx0, hx⟩ ↦ ?_⟩
  have h3 := hf x ⟨hx0, hx.trans_le (min_le_left _ _)⟩
  have h4 := hg x ⟨hx0, hx.trans_le (min_le_right _ _)⟩
  calc |f x + g x - (L + M)| = |(f x - L) + (g x - M)| := by ring_nf
    _ ≤ |f x - L| + |g x - M| := abs_add_le _ _
    _ < ε := by linarith

/-- > $f(x)-g(x)\to L-M$ -/
theorem HasLimit.sub (hf : HasLimit f a L) (hg : HasLimit g a M) :
    HasLimit (fun x ↦ f x - g x) a (L - M) :=
  hasLimit_iff.2 ((hasLimit_iff.1 hf).sub (hasLimit_iff.1 hg))

/-- > $c\,f(x)\to c\,L$ for every number $c$ -/
theorem HasLimit.const_mul (c : ℝ) (hf : HasLimit f a L) :
    HasLimit (fun x ↦ c * f x) a (c * L) :=
  hasLimit_iff.2 ((hasLimit_iff.1 hf).const_mul c)

/-- > $f(x)\,g(x)\to L\,M$ -/
theorem HasLimit.mul (hf : HasLimit f a L) (hg : HasLimit g a M) :
    HasLimit (fun x ↦ f x * g x) a (L * M) :=
  hasLimit_iff.2 ((hasLimit_iff.1 hf).mul (hasLimit_iff.1 hg))

/-- > $\frac{f(x)}{g(x)}\to\frac{L}{M}$, provided that $M\neq 0$. -/
theorem HasLimit.div (hf : HasLimit f a L) (hg : HasLimit g a M) (hM : M ≠ 0) :
    HasLimit (fun x ↦ f x / g x) a (L / M) :=
  hasLimit_iff.2 ((hasLimit_iff.1 hf).div (hasLimit_iff.1 hg) hM)

/-- > $\lim_{x\to a}c=c$ -/
theorem hasLimit_const (c : ℝ) : HasLimit (fun _ ↦ c) a c :=
  fun ε hε ↦ ⟨1, one_pos, fun _ _ ↦ by simpa using hε⟩

/-- > $\lim_{x\to a}x=a$ -/
theorem hasLimit_id : HasLimit (fun x ↦ x) a a :=
  fun ε hε ↦ ⟨ε, hε, fun _ hx ↦ hx.2⟩

/-- > for a polynomial, and for a quotient of polynomials whose bottom is not $0$ at $a$, the limit
> is the value at $a$.

Το `p.eval a` είναι η τιμή του πολυωνύμου `p` στο `a`. -/
theorem hasLimit_polynomial (p : Polynomial ℝ) : HasLimit (fun x ↦ p.eval x) a (p.eval a) :=
  hasLimit_iff.2 (p.continuous.continuousAt.tendsto.mono_left nhdsWithin_le_nhds)

/-- > for a quotient of polynomials whose bottom is not $0$ at $a$, the limit is the value at
> $a$. -/
theorem hasLimit_polynomial_div (p q : Polynomial ℝ) (hq : q.eval a ≠ 0) :
    HasLimit (fun x ↦ p.eval x / q.eval x) a (p.eval a / q.eval a) :=
  (hasLimit_polynomial p).div (hasLimit_polynomial q) hq

/-- > $$ \lim_{x\to 2}\frac{x^2+1}{x+3}=\frac{5}{5}=1. $$ -/
theorem quotient_at_two : HasLimit (fun x ↦ (x ^ 2 + 1) / (x + 3)) 2 1 := by
  have h1 := ((hasLimit_id (a := 2)).mul hasLimit_id).add (hasLimit_const 1)
  have h2 := (hasLimit_id (a := 2)).add (hasLimit_const 3)
  have h3 := h1.div h2 (by norm_num)
  norm_num [← sq] at h3
  exact h3

/-- Το όριο δεν κοιτάζει το `a`: δύο συναρτήσεις που συμφωνούν παντού αλλού έχουν το ίδιο όριο. -/
theorem HasLimit.congr (hf : HasLimit f a L) (hfg : ∀ x, x ≠ a → g x = f x) : HasLimit g a L := by
  intro ε hε
  obtain ⟨δ, hδ, hw⟩ := hf ε hε
  refine ⟨δ, hδ, fun x hx ↦ ?_⟩
  rw [hfg x (sub_ne_zero.1 (abs_pos.1 hx.1))]
  exact hw x hx

/-- > For $x\neq 3$,
> $$ \frac{x^2-9}{x-3}=x+3, $$ -/
theorem cancel_at_three (x : ℝ) (hx : x ≠ 3) : (x ^ 2 - 9) / (x - 3) = x + 3 := by
  have : x - 3 ≠ 0 := sub_ne_zero.2 hx
  field_simp
  ring

/-- > and the limit ignores the point $x=3$. So the limit at $3$ is $6$. -/
theorem cancel_at_three_limit : HasLimit (fun x ↦ (x ^ 2 - 9) / (x - 3)) 3 6 := by
  have h1 := (hasLimit_id (a := 3)).add (hasLimit_const 3)
  norm_num at h1
  exact h1.congr cancel_at_three

/-! ### The squeeze theorem -/

/-- > Suppose that $g(x)\le f(x)\le h(x)$ for all $x$ near $a$, except possibly at $a$. If $g$ and
> $h$ both have the limit $L$ at $a$, then $f$ also has the limit $L$ at $a$.

Το «κοντά στο `a`» είναι ένα `r > 0`: η ανισότητα ισχύει όπου το `x` απέχει λιγότερο από `r`. Η
απόδειξη ακολουθεί τη σελίδα. -/
theorem squeeze (hg : HasLimit g a L) (hh : HasLimit h a L) (r : ℝ) (hr : r > 0)
    (hgfh : ∀ x, 0 < |x - a| ∧ |x - a| < r → g x ≤ f x ∧ f x ≤ h x) : HasLimit f a L := by
  intro ε hε
  obtain ⟨δ₁, h₁, hg⟩ := hg ε hε
  obtain ⟨δ₂, h₂, hh⟩ := hh ε hε
  refine ⟨min r (min δ₁ δ₂), lt_min hr (lt_min h₁ h₂), fun x ⟨hx0, hx⟩ ↦ ?_⟩
  obtain ⟨hxr, hx⟩ := lt_min_iff.1 hx
  obtain ⟨hx1, hx2⟩ := lt_min_iff.1 hx
  have h3 := abs_lt.1 (hg x ⟨hx0, hx1⟩)
  have h4 := abs_lt.1 (hh x ⟨hx0, hx2⟩)
  have h5 := hgfh x ⟨hx0, hxr⟩
  exact abs_lt.2 ⟨by linarith, by linarith⟩

/-- > The values of $\sin\frac{1}{x}$ swing between $-1$ and $1$ faster and faster near $0$, and
> have no limit there.

Όσο κοντά στο `0` κι αν μείνουμε, υπάρχει σημείο με τιμή `1` και σημείο με τιμή `-1`. -/
theorem sin_one_div_no_limit (L : ℝ) : ¬ HasLimit (fun x ↦ sin (1 / x)) 0 L := by
  intro hL
  obtain ⟨δ, hδ, hw⟩ := hL 1 one_pos
  obtain ⟨n, hn⟩ := exists_nat_gt (1 / δ + 1)
  have hn1 : (1 : ℝ) < n := by
    have : 0 < 1 / δ := by positivity
    linarith
  have hpi := pi_gt_three
  have close (u : ℝ) (hu : u > n) : 0 < |1 / u - 0| ∧ |1 / u - 0| < δ := by
    have hu0 : 0 < u := by linarith
    have : 0 < 1 / u := by positivity
    rw [sub_zero, abs_of_pos this]
    exact ⟨this, (one_div_lt hu0 hδ).2 (by linarith)⟩
  have h1 := hw _ (close (π / 2 + n * (2 * π)) (by nlinarith))
  have h2 := hw _ (close (-(π / 2) + n * (2 * π)) (by nlinarith))
  simp only [one_div_one_div, sin_add_nat_mul_two_pi, sin_neg, sin_pi_div_two] at h1 h2
  linarith [(abs_lt.1 h1).2, (abs_lt.1 h2).1]

/-- > But $-x^2\le x^2\sin\frac{1}{x}\le x^2$ -/
theorem square_mul_sin_bounds (x : ℝ) :
    -x ^ 2 ≤ x ^ 2 * sin (1 / x) ∧ x ^ 2 * sin (1 / x) ≤ x ^ 2 := by
  have h1 := neg_one_le_sin (1 / x)
  have h2 := sin_le_one (1 / x)
  constructor <;> nlinarith [sq_nonneg x]

/-- > and both ends tend to $0$. -/
theorem square_at_zero : HasLimit (fun x ↦ x ^ 2) 0 0 ∧ HasLimit (fun x ↦ -x ^ 2) 0 0 := by
  have h1 := (hasLimit_id (a := 0)).mul hasLimit_id
  have h2 := h1.const_mul (-1)
  norm_num [← sq] at h1 h2
  exact ⟨h1, h2⟩

/-- > So $\lim_{x\to 0}x^2\sin\frac{1}{x}=0$. -/
theorem square_mul_sin : HasLimit (fun x ↦ x ^ 2 * sin (1 / x)) 0 0 :=
  squeeze square_at_zero.2 square_at_zero.1 1 one_pos fun x _ ↦ square_mul_sin_bounds x

/-! ### The limit of sin x / x -/

/-- > For the proof, take an angle $x$ with $0<x<\frac{\pi}{2}$ in a circle of radius $1$.

> $$ \frac{\sin x}{2}<\frac{x}{2}<\frac{\tan x}{2}. $$ -/
theorem areas (x : ℝ) (hx : 0 < x ∧ x < π / 2) : sin x / 2 < x / 2 ∧ x / 2 < tan x / 2 := by
  have h1 := sin_lt hx.1
  have h2 := lt_tan hx.1 hx.2
  constructor <;> linarith

/-- > Multiply by $2$ and divide by $\sin x$, which is positive:
> $$ 1<\frac{x}{\sin x}<\frac{1}{\cos x}. $$ -/
theorem trap_reciprocal (x : ℝ) (hx : 0 < x ∧ x < π / 2) :
    0 < sin x ∧ 1 < x / sin x ∧ x / sin x < 1 / cos x := by
  have hs : 0 < sin x := sin_pos_of_pos_of_lt_pi hx.1 (by linarith [pi_pos])
  have hc : 0 < cos x := cos_pos_of_mem_Ioo ⟨by linarith [pi_pos], hx.2⟩
  obtain ⟨h1, h2⟩ := areas x hx
  rw [tan_eq_sin_div_cos] at h2
  have h3 : x < sin x / cos x := by linarith
  rw [lt_div_iff₀ hc] at h3
  exact ⟨hs, by rw [lt_div_iff₀ hs]; linarith, by rw [div_lt_div_iff₀ hs hc]; linarith⟩

/-- > $$ \cos x<\frac{\sin x}{x}<1. $$ -/
theorem trap_right (x : ℝ) (hx : 0 < x ∧ x < π / 2) : cos x < sin x / x ∧ sin x / x < 1 := by
  have hc : 0 < cos x := cos_pos_of_mem_Ioo ⟨by linarith [pi_pos], hx.2⟩
  obtain ⟨hs, h1, h2⟩ := trap_reciprocal x hx
  rw [lt_div_iff₀ hs] at h1
  rw [div_lt_div_iff₀ hs hc] at h2
  exact ⟨by rw [lt_div_iff₀ hx.1]; linarith, by rw [div_lt_iff₀ hx.1]; linarith⟩

/-- > Changing $x$ to $-x$ changes neither $\cos x$ nor $\frac{\sin x}{x}$, so this also holds for
> $-\frac{\pi}{2}<x<0$. -/
theorem trap (x : ℝ) (hx : 0 < |x| ∧ |x| < π / 2) : cos x < sin x / x ∧ sin x / x < 1 := by
  rcases abs_cases x with ⟨h1, _⟩ | ⟨h1, _⟩ <;> rw [h1] at hx
  · exact trap_right x hx
  · simpa using trap_right (-x) hx

/-- > we get $|\sin t|\le|t|$ for every small $t$, positive or negative. -/
theorem abs_sin_le (t : ℝ) : |sin t| ≤ |t| :=
  abs_sin_le_abs

/-- > From the identity $\cos 2t=1-2\sin^2 t$ -/
theorem cos_double (t : ℝ) : cos (2 * t) = 1 - 2 * sin t ^ 2 := by
  rw [cos_two_mul]
  linarith [sin_sq_add_cos_sq t]

/-- > $$ 0\le 1-\cos x=2\sin^2\frac{x}{2}\le\frac{x^2}{2}. $$ -/
theorem one_sub_cos (x : ℝ) :
    0 ≤ 1 - cos x ∧ 1 - cos x = 2 * sin (x / 2) ^ 2 ∧ 2 * sin (x / 2) ^ 2 ≤ x ^ 2 / 2 := by
  have h1 := cos_double (x / 2)
  rw [mul_div_cancel₀ x two_ne_zero] at h1
  have h2 := sq_le_sq.2 (abs_sin_le (x / 2))
  exact ⟨by linarith [cos_le_one x], by linarith, by linarith⟩

/-- > By the squeeze theorem $1-\cos x\to 0$, that is, $\cos x\to 1$. -/
theorem cos_at_zero : HasLimit (fun x ↦ 1 - cos x) 0 0 ∧ HasLimit (fun x ↦ cos x) 0 1 := by
  have h1 := square_at_zero.1.const_mul (1 / 2)
  norm_num at h1
  have h2 : HasLimit (fun x ↦ 1 - cos x) 0 0 :=
    squeeze (hasLimit_const 0) h1 1 one_pos fun x _ ↦ by
      obtain ⟨h3, h4, h5⟩ := one_sub_cos x
      exact ⟨h3, by linarith⟩
  exact ⟨h2, by simpa using (hasLimit_const 1).sub h2⟩

/-- > With $x$ in radians,
> $$ \lim_{x\to 0}\frac{\sin x}{x}=1. $$

> $\frac{\sin x}{x}\to 1$ as $x\to 0$, in radians. -/
theorem sin_div_self : HasLimit (fun x ↦ sin x / x) 0 1 :=
  squeeze cos_at_zero.2 (hasLimit_const 1) (π / 2) (by positivity) fun x hx ↦ by
    rw [sub_zero] at hx
    exact ⟨(trap x hx).1.le, (trap x hx).2.le⟩

/-- Γενικά `sin (c x) / x → c`, για κάθε `c > 0`. Χρειάζεται πιο κάτω, τρεις φορές. -/
theorem sin_mul_div (c : ℝ) (hc : c > 0) : HasLimit (fun x ↦ sin (c * x) / x) 0 c := by
  intro ε hε
  obtain ⟨δ, hδ, hw⟩ := sin_div_self (ε / c) (by positivity)
  refine ⟨δ / c, by positivity, fun x hx ↦ ?_⟩
  rw [sub_zero] at hx
  have hx0 : x ≠ 0 := abs_pos.1 hx.1
  have h1 := hw (c * x) (by
    rw [sub_zero, abs_mul, abs_of_pos hc]
    exact ⟨mul_pos hc hx.1, by rw [mul_comm]; exact (lt_div_iff₀ hc).1 hx.2⟩)
  have h2 : sin (c * x) / x - c = c * (sin (c * x) / (c * x) - 1) := by field_simp
  simp only
  rw [h2, abs_mul, abs_of_pos hc]
  calc c * |sin (c * x) / (c * x) - 1| < c * (ε / c) := mul_lt_mul_of_pos_left h1 hc
    _ = ε := by field_simp

/-! ## Common mistakes -/

/-- > The limit is $1$ only in radians.

Οι `x` μοίρες είναι `x * (π / 180)` ακτίνια. Το όριο τότε είναι `π / 180`, όχι `1`. -/
theorem sin_in_degrees :
    HasLimit (fun x ↦ sin (x * (π / 180)) / x) 0 (π / 180) ∧ π / 180 ≠ 1 := by
  constructor
  · simpa [mul_comm] using sin_mul_div (π / 180) (by positivity)
  · have := pi_lt_four
    intro h1
    linarith

/-! ## Check yourself -/

/-- > For $\lim_{x\to 2}(3x-1)=5$ and $\varepsilon=0.3$, which is the largest $\delta$ that works?

> The error is $3\,|x-2|$, and it stays below $0.3$ exactly when $|x-2|<0.1$. -/
theorem question_largest_delta :
    (∀ x : ℝ, |3 * x - 1 - 5| < 0.3 ↔ |x - 2| < 0.1) ∧
    Works (fun x ↦ 3 * x - 1) 2 5 0.3 0.1 ∧
    ∀ δ > 0.1, ¬ Works (fun x ↦ 3 * x - 1) 2 5 0.3 δ := by
  have h1 (x : ℝ) : |3 * x - 1 - 5| < 0.3 ↔ |x - 2| < 0.1 := by
    rw [show 3 * x - 1 - 5 = 3 * (x - 2) by ring, abs_mul, abs_of_pos (by norm_num : (0 : ℝ) < 3)]
    constructor <;> intro <;> linarith
  refine ⟨h1, fun x hx ↦ (h1 x).2 hx.2, fun δ hδ hw ↦ ?_⟩
  have h2 : |(2.1 : ℝ) - 2| = 0.1 := by norm_num [abs_of_pos]
  have := (h1 2.1).1 (hw 2.1 ⟨by rw [h2]; norm_num, by rw [h2]; exact hδ⟩)
  rw [h2] at this
  exact lt_irrefl _ this

/-- > which numbers satisfy $|x-3|<0.5$?

> Those with $2.5<x<3.5$ -/
theorem question_distance (x : ℝ) : |x - 3| < 0.5 ↔ 2.5 < x ∧ x < 3.5 := by
  rw [abs_lt]
  constructor <;> rintro ⟨h1, h2⟩ <;> constructor <;> linarith

/-- > What is $\lim_{x\to 2}\frac{x^2-4}{x-2}$?

> For $x\neq 2$ the fraction equals $x+2$, which tends to $4$. -/
theorem question_cancel :
    (∀ x : ℝ, x ≠ 2 → (x ^ 2 - 4) / (x - 2) = x + 2) ∧
    HasLimit (fun x ↦ (x ^ 2 - 4) / (x - 2)) 2 4 := by
  have h1 (x : ℝ) (hx : x ≠ 2) : (x ^ 2 - 4) / (x - 2) = x + 2 := by
    have : x - 2 ≠ 0 := sub_ne_zero.2 hx
    field_simp
    ring
  have h2 := (hasLimit_id (a := 2)).add (hasLimit_const 2)
  norm_num at h2
  exact ⟨h1, h2.congr h1⟩

/-- > What is $\lim_{x\to 0}\frac{\sin 3x}{x}$?

> Write the fraction as $3\cdot\frac{\sin 3x}{3x}$. As $x\to 0$, also $3x\to 0$, so the second
> factor tends to $1$. -/
theorem question_sin : HasLimit (fun x ↦ sin (3 * x) / x) 0 3 :=
  sin_mul_div 3 (by norm_num)

/-- > What is $\lim_{x\to\infty}\frac{4x+1}{2x-3}$?

> Dividing by $x$ gives $\frac{4+\frac{1}{x}}{2-\frac{3}{x}}$, which tends to $\frac{4}{2}=2$. -/
theorem question_infinity :
    (∀ x : ℝ, x ≠ 0 → (4 * x + 1) / (2 * x - 3) = (4 + 1 / x) / (2 - 3 / x)) ∧
    HasLimitAtInfinity (fun x ↦ (4 * x + 1) / (2 * x - 3)) 2 := by
  have h0 (x : ℝ) (hx : x ≠ 0) : (4 * x + 1) / (2 * x - 3) = (4 + 1 / x) / (2 - 3 / x) := by
    field_simp
  have h1 : Tendsto (fun x : ℝ ↦ 1 / x) atTop (𝓝 0) := hasLimitAtInfinity_iff.1 one_div_at_infinity
  have h2 : Tendsto (fun x : ℝ ↦ 3 / x) atTop (𝓝 0) := by
    simpa [div_eq_mul_inv] using h1.const_mul 3
  have h3 : Tendsto (fun x : ℝ ↦ (4 + 1 / x) / (2 - 3 / x)) atTop (𝓝 ((4 + 0) / (2 - 0))) :=
    (h1.const_add 4).div (h2.const_sub 2) (by norm_num)
  rw [show ((4 : ℝ) + 0) / (2 - 0) = 2 by norm_num] at h3
  refine ⟨h0, hasLimitAtInfinity_iff.2 (h3.congr' ?_)⟩
  filter_upwards [eventually_ne_atTop 0] with x hx
  exact (h0 x hx).symm

/-! ## Where it is used -/

/-- > As $x\to\infty$, the term $e^{-x}$ tends to $0$, so $\sigma(x)\to 1$. -/
theorem sigmoid_at_infinity :
    HasLimitAtInfinity (fun x ↦ exp (-x)) 0 ∧
    HasLimitAtInfinity (fun x ↦ 1 / (1 + exp (-x))) 1 := by
  have h1 := (tendsto_exp_neg_atTop_nhds_zero).const_add 1
  have h2 : Tendsto (fun x : ℝ ↦ 1 / (1 + exp (-x))) atTop (𝓝 (1 / (1 + 0))) :=
    tendsto_const_nhds.div h1 (by norm_num)
  rw [show (1 : ℝ) / (1 + 0) = 1 by norm_num] at h2
  exact ⟨hasLimitAtInfinity_iff.2 tendsto_exp_neg_atTop_nhds_zero, hasLimitAtInfinity_iff.2 h2⟩

/-- > As $x\to-\infty$, the bottom grows without bound, so $\sigma(x)\to 0$. -/
theorem sigmoid_at_neg_infinity : HasLimitAtNegInfinity (fun x ↦ 1 / (1 + exp (-x))) 0 := by
  have h1 : Tendsto (fun x : ℝ ↦ 1 + exp (-x)) atBot atTop :=
    tendsto_atTop_add_const_left _ _ (tendsto_exp_atTop.comp tendsto_neg_atBot_atTop)
  simp only [hasLimitAtNegInfinity_iff, one_div]
  exact h1.inv_tendsto_atTop

/-- > The formula gets as close to $0$ and $1$ as you like, but never reaches them. -/
theorem sigmoid_between (x : ℝ) : 0 < 1 / (1 + exp (-x)) ∧ 1 / (1 + exp (-x)) < 1 := by
  have h1 := exp_pos (-x)
  exact ⟨by positivity, by rw [div_lt_one (by positivity)]; linarith⟩

/-- > because the fraction equals $\frac{1}{2}\left(\frac{\sin(x/2)}{x/2}\right)^2$. -/
theorem one_sub_cos_div (x : ℝ) (hx : x ≠ 0) :
    (1 - cos x) / x ^ 2 = 1 / 2 * (sin (x / 2) / (x / 2)) ^ 2 := by
  rw [(one_sub_cos x).2.1]
  field_simp

/-- > The rules of this chapter give $\lim_{x\to 0}\frac{1-\cos x}{x^2}=\frac{1}{2}$ -/
theorem one_sub_cos_div_limit : HasLimit (fun x ↦ (1 - cos x) / x ^ 2) 0 (1 / 2) := by
  have h1 := sin_mul_div (1 / 2) (by norm_num)
  have h2 := (h1.mul h1).const_mul 2
  norm_num at h2
  refine h2.congr fun x hx ↦ ?_
  rw [one_sub_cos_div x hx]
  field_simp

end Gnosin
