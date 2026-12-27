import Gnosin.Calculus1.Limits

/-!
# Η παράγωγος: `mathematics/calculus-1/derivative`

Οι προτάσεις του κεφαλαίου στη γλώσσα της Lean. Οι γραμμές που αρχίζουν με `>` είναι αυτούσιες από
την αγγλική σελίδα. Τι σημαίνουν τα σύμβολα και τι μένει για άνθρωπο: `lean/README.md`.

Το όριο είναι το `HasLimit` του κεφαλαίου για τα όρια.
-/

open Filter Topology Real

namespace Gnosin

variable {f : ℝ → ℝ} {a m : ℝ}

/-! ## The definition -/

/-- > we write $\lim_{h\to 0}g(h)=L$ when $g(h)$ gets as close to $L$ as we like, as long as $h$ is
> close enough to $0$ but not equal to $0$. -/
theorem limit_reminder (g : ℝ → ℝ) (L : ℝ) :
    HasLimit g 0 L ↔ ∀ ε > 0, ∃ δ > 0, ∀ h, 0 < |h| ∧ |h| < δ → |g h - L| < ε := by
  simp only [HasLimit, Works, sub_zero]

/-- > If the limit
> $$ f'(a)=\lim_{h\to 0}\frac{f(a+h)-f(a)}{h} $$
> exists and is a real number, we say that $f$ is **differentiable** at $a$. The number $f'(a)$ is
> the **derivative** of $f$ at $a$.

Το `HasDerivative f a m` λέει ότι η παράγωγος της `f` στο `a` είναι ο αριθμός `m`. Το «έχει παράγωγο
στο `a`» γράφεται `∃ m, HasDerivative f a m`. -/
def HasDerivative (f : ℝ → ℝ) (a m : ℝ) : Prop :=
  HasLimit (fun h ↦ (f (a + h) - f a) / h) 0 m

/-- Ο ορισμός της σελίδας είναι ισοδύναμος με της Mathlib, της βιβλιοθήκης μαθηματικών της Lean. -/
theorem hasDerivative_iff : HasDerivative f a m ↔ HasDerivAt f m a := by
  rw [hasDerivAt_iff_tendsto_slope_zero, HasDerivative, hasLimit_iff]
  simp only [smul_eq_mul, div_eq_inv_mul]

/-- Η σελίδα λέει «η παράγωγος». Μπορεί, γιατί δεν υπάρχουν ποτέ δύο διαφορετικές. -/
theorem HasDerivative.unique {m' : ℝ} (h : HasDerivative f a m) (h' : HasDerivative f a m') :
    m = m' :=
  HasLimit.unique h h'

/-- Αντί για `x → a` μπορούμε να γράψουμε `x = a + h` με `h → 0`. -/
theorem hasLimit_shift {L : ℝ} : HasLimit f a L ↔ HasLimit (fun h ↦ f (a + h)) 0 L := by
  refine forall₂_congr fun ε _ ↦ exists_congr fun δ ↦ and_congr_right fun _ ↦ ⟨fun hw h hh ↦ ?_,
    fun hw x hx ↦ ?_⟩
  · exact hw (a + h) (by simpa using hh)
  · simpa using hw (x - a) (by simpa using hx)

/-- > If we write $x=a+h$, the same limit takes the form
> $$ f'(a)=\lim_{x\to a}\frac{f(x)-f(a)}{x-a}. $$ -/
theorem hasDerivative_iff_slope :
    HasDerivative f a m ↔ HasLimit (fun x ↦ (f x - f a) / (x - a)) a m := by
  rw [hasLimit_shift]
  simp only [HasDerivative, add_sub_cancel_left]

/-- > The tangent passes through the point $(a,f(a))$ with slope $f'(a)$, so its equation is
> $$ y=f(a)+f'(a)\,(x-a). $$

Κάθε ευθεία `m * x + b` που περνά από το `(a, f a)` έχει αυτή την εξίσωση. -/
theorem tangent_equation (b : ℝ) (hb : m * a + b = f a) (x : ℝ) :
    m * x + b = f a + m * (x - a) := by
  linarith

/-! ## The problem -/

/-- > For every $h\neq 0$,
> $$ \begin{aligned} \frac{s(1+h)-s(1)}{h}&=\frac{(1+h)^2-1}{h}\\[2ex]
> &=\frac{2h+h^2}{h}=2+h. \end{aligned} $$ -/
theorem ball_average (h : ℝ) (hh : h ≠ 0) : ((1 + h) ^ 2 - 1 ^ 2) / h = 2 + h := by
  field_simp
  ring

/-! ## A worked example -/

/-- > $$ \frac{a^2+2ah+h^2-a^2}{h}=\frac{2ah+h^2}{h}=2a+h $$ -/
theorem square_quotient (a h : ℝ) (hh : h ≠ 0) : ((a + h) ^ 2 - a ^ 2) / h = 2 * a + h := by
  field_simp
  ring

/-- > $$ f'(a)=\lim_{h\to 0}(2a+h)=2a $$

> So the derivative of $x^2$ is $2x$. -/
theorem derivative_square (a : ℝ) : HasDerivative (fun x ↦ x ^ 2) a (2 * a) := by
  have h1 := (hasLimit_const (a := 0) (2 * a)).add hasLimit_id
  rw [add_zero] at h1
  exact h1.congr (square_quotient a)

/-- > So we say that at $t=1$ the ball is moving at exactly $2$ metres per second. -/
theorem ball_speed : HasDerivative (fun t ↦ t ^ 2) 1 2 := by
  simpa using derivative_square 1

/-! ## Your turn -/

/-- > $$ \frac{3a^2h+3ah^2+h^3}{h}=3a^2+3ah+h^2. $$ -/
theorem cube_quotient (a h : ℝ) (hh : h ≠ 0) :
    ((a + h) ^ 3 - a ^ 3) / h = 3 * a ^ 2 + 3 * a * h + h ^ 2 := by
  field_simp
  ring

/-- > As $h\to 0$, the terms $3ah$ and $h^2$ tend to $0$. So $f'(a)=3a^2$. -/
theorem derivative_cube (a : ℝ) : HasDerivative (fun x ↦ x ^ 3) a (3 * a ^ 2) := by
  have h1 := (((hasLimit_const (a := 0) (3 * a ^ 2)).add (hasLimit_id.const_mul (3 * a))).add
    square_at_zero.1)
  simp only [mul_zero, add_zero] at h1
  exact h1.congr (cube_quotient a)

/-- > $$ \begin{aligned}
> \frac{1}{h}\left(\frac{1}{a+h}-\frac{1}{a}\right)&=\frac{1}{h}\cdot\frac{a-(a+h)}{a(a+h)}\\[2ex]
> &=\frac{1}{h}\cdot\frac{-h}{a(a+h)}\\[2ex] &=-\frac{1}{a(a+h)}. \end{aligned} $$ -/
theorem one_div_quotient (a h : ℝ) (ha : a ≠ 0) (hh : h ≠ 0) (hah : a + h ≠ 0) :
    1 / h * (1 / (a + h) - 1 / a) = -(1 / (a * (a + h))) := by
  field_simp
  ring

/-- > Find the derivative of $f(x)=\frac{1}{x}$ at a point $a\neq 0$.

> $$ f'(a)=-\frac{1}{a^2}. $$

> The result is always negative -/
theorem derivative_one_div (a : ℝ) (ha : a ≠ 0) :
    HasDerivative (fun x ↦ 1 / x) a (-(1 / a ^ 2)) ∧ -(1 / a ^ 2) < 0 := by
  constructor
  · rw [hasDerivative_iff]
    simpa [one_div] using hasDerivAt_inv ha
  · have : 0 < a ^ 2 := by positivity
    have : 0 < 1 / a ^ 2 := by positivity
    linarith

/-! ## The picture -/

/-- > The slope is $-2$ at $a=-1$ and $0$ at $a=0$. -/
theorem picture_square_slopes :
    HasDerivative (fun x ↦ x ^ 2) (-1) (-2) ∧ HasDerivative (fun x ↦ x ^ 2) 0 0 := by
  constructor
  · simpa using derivative_square (-1)
  · simpa using derivative_square 0

/-- Η παράγωγος του `x ^ 3 - 3 * x`, της δεύτερης συνάρτησης στο γράφημα. -/
theorem derivative_cubic (a : ℝ) :
    HasDerivative (fun x ↦ x ^ 3 - 3 * x) a (3 * a ^ 2 - 3) := by
  refine (HasLimit.sub (derivative_cube a) (hasLimit_const 3)).congr fun h hh ↦ ?_
  field_simp
  ring

/-- > For which values of $a$ is the tangent horizontal?

> For $a=1$ and $a=-1$. -/
theorem picture_horizontal (a : ℝ) :
    HasDerivative (fun x ↦ x ^ 3 - 3 * x) a 0 ↔ a = 1 ∨ a = -1 := by
  constructor
  · intro h0
    have h1 := h0.unique (derivative_cubic a)
    have h2 : (a - 1) * (a + 1) = 0 := by linarith
    rcases mul_eq_zero.1 h2 with h3 | h3
    · exact Or.inl (by linarith)
    · exact Or.inr (by linarith)
  · rintro (rfl | rfl)
    · simpa using derivative_cubic 1
    · simpa using derivative_cubic (-1)

/-- > These are the bottom of the valley and the top of the hill.

Σε απόσταση μικρότερη από `1`, η τιμή στο `1` είναι η μικρότερη και η τιμή στο `-1` η μεγαλύτερη. -/
theorem picture_valley_and_hill (x : ℝ) :
    (|x - 1| < 1 → (1 : ℝ) ^ 3 - 3 * 1 ≤ x ^ 3 - 3 * x) ∧
    (|x - -1| < 1 → x ^ 3 - 3 * x ≤ (-1) ^ 3 - 3 * (-1)) := by
  constructor <;> intro hx <;> obtain ⟨h1, h2⟩ := abs_lt.1 hx
  · nlinarith [mul_nonneg (sq_nonneg (x - 1)) (by linarith : (0 : ℝ) ≤ x + 2)]
  · nlinarith [mul_nonneg (sq_nonneg (x + 1)) (by linarith : (0 : ℝ) ≤ 2 - x)]

/-! ## When there is no derivative -/

/-- > For $f(x)=|x|$ at $0$, the difference quotient is $\frac{|h|}{h}$. It equals $1$ when $h>0$
> and $-1$ when $h<0$, so there is no single limit. -/
theorem abs_no_derivative :
    (∀ h : ℝ, (|0 + h| - |0|) / h = |h| / h) ∧
    (∀ h : ℝ, h > 0 → |h| / h = 1) ∧ (∀ h : ℝ, h < 0 → |h| / h = -1) ∧
    ¬ ∃ m, HasDerivative (fun x ↦ |x|) 0 m := by
  refine ⟨fun h ↦ by simp, fun h hh ↦ ?_, fun h hh ↦ ?_, ?_⟩
  · rw [abs_of_pos hh, div_self hh.ne']
  · rw [abs_of_neg hh, neg_div, div_self hh.ne]
  · rintro ⟨m, hm⟩
    exact sign_no_limit m (by simpa [HasDerivative] using hm)

/-- Μεγαλώνει χωρίς όριο κοντά στο `a`: ξεπερνά κάθε αριθμό `K`, αν το `x` πλησιάσει αρκετά. -/
def GrowsWithoutBound (f : ℝ → ℝ) (a : ℝ) : Prop :=
  ∀ K, ∃ δ > 0, ∀ x, 0 < |x - a| ∧ |x - a| < δ → f x > K

/-- Ισοδύναμο με τον ορισμό της Mathlib. -/
theorem growsWithoutBound_iff : GrowsWithoutBound f a ↔ Tendsto f (𝓝[≠] a) atTop := by
  rw [(nhdsWithin_hasBasis Metric.nhds_basis_ball _).tendsto_iff atTop_basis_Ioi]
  simp only [GrowsWithoutBound, abs_pos, sub_ne_zero, Set.mem_inter_iff, Metric.mem_ball,
    Real.dist_eq, Set.mem_compl_iff, Set.mem_singleton_iff, Set.mem_Ioi, true_implies, gt_iff_lt,
    and_comm, ne_eq]

/-- Ό,τι μεγαλώνει χωρίς όριο δεν έχει για όριο κανέναν αριθμό. -/
theorem GrowsWithoutBound.no_limit (hf : GrowsWithoutBound f a) (L : ℝ) : ¬ HasLimit f a L := by
  intro hL
  obtain ⟨δ₁, h₁, hw⟩ := hL 1 one_pos
  obtain ⟨δ₂, h₂, hK⟩ := hf (L + 1)
  have hpos : 0 < min δ₁ δ₂ / 2 := half_pos (lt_min h₁ h₂)
  have hlt : min δ₁ δ₂ / 2 < min δ₁ δ₂ := half_lt_self (lt_min h₁ h₂)
  have habs : |a + min δ₁ δ₂ / 2 - a| = min δ₁ δ₂ / 2 := by
    rw [add_sub_cancel_left, abs_of_pos hpos]
  have h3 := hw _ ⟨by rw [habs]; exact hpos, by rw [habs]; exact hlt.trans_le (min_le_left _ _)⟩
  have h4 := hK _ ⟨by rw [habs]; exact hpos, by rw [habs]; exact hlt.trans_le (min_le_right _ _)⟩
  linarith [(abs_lt.1 h3).2]

/-- > which is defined for negative numbers too: $\sqrt[3]{-8}=-2$, because $(-2)^3=-8$.

Κάθε αριθμός έχει ακριβώς μία κυβική ρίζα. Πιο κάτω η `r` είναι η κυβική ρίζα: `r x ^ 3 = x` για
κάθε `x`. -/
theorem cube_root_exists (x : ℝ) : ∃! y : ℝ, y ^ 3 = x := by
  have hodd : Odd 3 := by decide
  have root (z : ℝ) (hz : 0 ≤ z) : (z ^ (1 / 3 : ℝ)) ^ 3 = z := by
    rw [← rpow_natCast, ← rpow_mul hz]
    norm_num
  have h1 : ∃ y : ℝ, y ^ 3 = x := by
    rcases le_total 0 x with hx | hx
    · exact ⟨_, root x hx⟩
    · exact ⟨-(-x) ^ (1 / 3 : ℝ), by rw [hodd.neg_pow, root (-x) (by linarith), neg_neg]⟩
  obtain ⟨y, hy⟩ := h1
  exact ⟨y, hy, fun z hz ↦ hodd.strictMono_pow.injective (hz.trans hy.symm)⟩

/-- > At $0$ the difference quotient is
> $$ \frac{\sqrt[3]{h}}{h}=\frac{1}{\sqrt[3]{h^2}}, $$ -/
theorem cube_root_quotient (r : ℝ → ℝ) (hr : ∀ x, r x ^ 3 = x) (h : ℝ) (hh : h ≠ 0) :
    (r (0 + h) - r 0) / h = r h / h ∧ r h / h = 1 / r (h ^ 2) ∧ r (h ^ 2) = r h ^ 2 := by
  have hodd : Odd 3 := by decide
  have h0 : r 0 = 0 := by simpa using hr 0
  have h1 : r h ≠ 0 := fun h2 ↦ hh (by rw [← hr h, h2]; norm_num)
  have h2 : r (h ^ 2) = r h ^ 2 := by
    refine hodd.strictMono_pow.injective ?_
    rw [hr, ← pow_mul, mul_comm, pow_mul, hr]
  refine ⟨by rw [zero_add, h0, sub_zero], ?_, h2⟩
  calc r h / h = r h / r h ^ 3 := by rw [hr h]
    _ = 1 / r h ^ 2 := by field_simp
    _ = 1 / r (h ^ 2) := by rw [h2]

/-- > which grows without bound as $h\to 0$. The limit is not a real number. -/
theorem cube_root_no_derivative (r : ℝ → ℝ) (hr : ∀ x, r x ^ 3 = x) :
    GrowsWithoutBound (fun h ↦ (r (0 + h) - r 0) / h) 0 ∧ ¬ ∃ m, HasDerivative r 0 m := by
  have h1 : GrowsWithoutBound (fun h ↦ (r (0 + h) - r 0) / h) 0 := by
    intro K
    have hK : 1 ≤ |K| + 1 := by linarith [abs_nonneg K]
    have hc : 0 < 1 / (|K| + 1) := by positivity
    have hc1 : 1 / (|K| + 1) ≤ 1 := by rw [div_le_one (by linarith)]; exact hK
    refine ⟨(1 / (|K| + 1)) ^ 3, by positivity, fun h hh ↦ ?_⟩
    rw [sub_zero] at hh
    have hh0 : h ≠ 0 := abs_pos.1 hh.1
    obtain ⟨h2, h3, h4⟩ := cube_root_quotient r hr h hh0
    have h5 : |r h| < 1 / (|K| + 1) := by
      refine lt_of_pow_lt_pow_left₀ 3 hc.le ?_
      rw [← abs_pow, hr]
      exact hh.2
    have h6 : 0 < r h ^ 2 := by
      have : r h ≠ 0 := fun h7 ↦ hh0 (by rw [← hr h, h7]; norm_num)
      positivity
    have h7 : r h ^ 2 < 1 / (|K| + 1) := by
      rw [← sq_abs]
      nlinarith [abs_nonneg (r h)]
    have h8 := one_div_lt_one_div_of_lt h6 h7
    rw [one_div_one_div] at h8
    beta_reduce
    rw [h2, h3, h4]
    linarith [le_abs_self K]
  exact ⟨h1, fun ⟨m, hm⟩ ↦ h1.no_limit m hm⟩

/-! ## Differentiable means continuous -/

/-- Συνεχής στο `a`: το όριο στο `a` είναι η τιμή στο `a`. -/
def IsContinuousAt (f : ℝ → ℝ) (a : ℝ) : Prop :=
  HasLimit f a (f a)

/-- Ισοδύναμο με τον ορισμό της Mathlib. -/
theorem isContinuousAt_iff : IsContinuousAt f a ↔ ContinuousAt f a := by
  rw [IsContinuousAt, hasLimit_iff, continuousAt_iff_punctured_nhds]

/-- > If $f$ is differentiable at $a$, then $f$ is continuous at $a$.

> So the product tends to $f'(a)\cdot 0=0$. This means that $f(a+h)$ tends to $f(a)$, so $f$ is
> continuous at $a$.

> Differentiable means continuous.

Η απόδειξη ακολουθεί τη σελίδα: το `f (a + h) - f a` είναι ο λόγος επί `h`. -/
theorem HasDerivative.isContinuousAt (hf : HasDerivative f a m) : IsContinuousAt f a := by
  have h1 := HasLimit.mul hf hasLimit_id
  rw [mul_zero] at h1
  have h2 : HasLimit (fun h ↦ f (a + h) - f a) 0 0 :=
    h1.congr fun h hh ↦ (div_mul_cancel₀ _ hh).symm
  have h3 := h2.add (hasLimit_const (f a))
  rw [IsContinuousAt, hasLimit_shift]
  simpa using h3

/-- > Both functions are continuous at $0$, so being continuous is not enough to have a
> derivative. -/
theorem continuous_without_derivative :
    IsContinuousAt (fun x ↦ |x|) 0 ∧
    ∀ r : ℝ → ℝ, (∀ x, r x ^ 3 = x) → IsContinuousAt r 0 := by
  refine ⟨isContinuousAt_iff.2 continuous_abs.continuousAt, fun r hr ε hε ↦ ?_⟩
  have h0 : r 0 = 0 := by simpa using hr 0
  refine ⟨ε ^ 3, by positivity, fun x hx ↦ ?_⟩
  rw [sub_zero] at hx
  rw [h0, sub_zero]
  refine lt_of_pow_lt_pow_left₀ 3 hε.le ?_
  rw [← abs_pow, hr]
  exact hx.2

/-- > So a function that jumps at $a$ has no derivative there either. -/
theorem jump_no_derivative (hf : ¬ IsContinuousAt f a) : ¬ ∃ m, HasDerivative f a m :=
  fun ⟨_, hm⟩ ↦ hf hm.isContinuousAt

/-! ## Check yourself -/

/-- > What is the derivative of $f(x)=x^2+1$ at $a$?

> Adding $1$ moves the whole graph up without changing any slope, so the derivative is the same as
> for $x^2$. -/
theorem question_square_add_one (a : ℝ) : HasDerivative (fun x ↦ x ^ 2 + 1) a (2 * a) := by
  simpa [HasDerivative] using derivative_square a

/-- > At which point does $f(x)=|x-2|$ have no derivative?

> Near $0$ the graph is a straight line with slope $-1$, so the derivative there is $-1$.

Έχει παράγωγο παντού εκτός από το `2`. -/
theorem question_corner :
    (∀ a, (∃ m, HasDerivative (fun x ↦ |x - 2|) a m) ↔ a ≠ 2) ∧
    HasDerivative (fun x ↦ |x - 2|) 0 (-1) := by
  have left (a : ℝ) (ha : a < 2) : HasDerivative (fun x ↦ |x - 2|) a (-1) := by
    refine fun ε hε ↦ ⟨2 - a, by linarith, fun h ⟨hh0, hh⟩ ↦ ?_⟩
    rw [sub_zero] at hh0 hh
    have h1 : h ≠ 0 := abs_pos.1 hh0
    beta_reduce
    rw [abs_of_neg (by linarith [(abs_lt.1 hh).2] : a + h - 2 < 0),
      abs_of_neg (by linarith : a - 2 < 0),
      show (-(a + h - 2) - -(a - 2)) / h - -1 = 0 by field_simp; ring, abs_zero]
    exact hε
  have right (a : ℝ) (ha : a > 2) : HasDerivative (fun x ↦ |x - 2|) a 1 := by
    refine fun ε hε ↦ ⟨a - 2, by linarith, fun h ⟨hh0, hh⟩ ↦ ?_⟩
    rw [sub_zero] at hh0 hh
    have h1 : h ≠ 0 := abs_pos.1 hh0
    beta_reduce
    rw [abs_of_pos (by linarith [(abs_lt.1 hh).1] : 0 < a + h - 2),
      abs_of_pos (by linarith : 0 < a - 2),
      show (a + h - 2 - (a - 2)) / h - 1 = 0 by field_simp; ring, abs_zero]
    exact hε
  refine ⟨fun a ↦ ⟨?_, fun ha ↦ ?_⟩, left 0 (by norm_num)⟩
  · rintro ⟨m, hm⟩ rfl
    exact sign_no_limit m (by simpa [HasDerivative] using hm)
  · rcases lt_or_gt_of_ne ha with h1 | h1
    · exact ⟨_, left a h1⟩
    · exact ⟨_, right a h1⟩

/-- > True or false: if $f$ is continuous at $a$, then it is differentiable at $a$.

> The converse is not true. -/
theorem question_converse_false :
    ¬ ∀ (f : ℝ → ℝ) (a : ℝ), IsContinuousAt f a → ∃ m, HasDerivative f a m :=
  fun hall ↦ abs_no_derivative.2.2.2 (hall _ 0 continuous_without_derivative.1)

/-! ## Where it is used -/

/-- > For $f(x)=x^2$ with $\eta=0.1$ and starting point $x_0=4$, we get
> $4\to 3.2\to 2.56\to 2.048\to\cdots$ and move towards the minimum at $0$.

> The steps get smaller, because the slope gets smaller near the minimum. -/
theorem gradient_descent (x : ℕ → ℝ) (h0 : x 0 = 4)
    (hx : ∀ n, x (n + 1) = x n - 0.1 * (2 * x n)) :
    x 1 = 3.2 ∧ x 2 = 2.56 ∧ x 3 = 2.048 ∧
    (∀ n, |x (n + 2) - x (n + 1)| < |x (n + 1) - x n|) ∧
    ∀ ε > 0, ∃ N, ∀ n ≥ N, |x n - 0| < ε := by
  have h1 (n : ℕ) : x n = 4 * 0.8 ^ n := by
    induction n with
    | zero => simpa using h0
    | succ n ih =>
      rw [hx, ih, pow_succ]
      ring
  refine ⟨by rw [h1]; norm_num, by rw [h1]; norm_num, by rw [h1]; norm_num, fun n ↦ ?_, ?_⟩
  · have h2 : 0 < x n := by rw [h1]; positivity
    have h3 := hx n
    have h4 := hx (n + 1)
    rw [abs_of_neg (by linarith), abs_of_neg (by linarith)]
    linarith
  · have h2 : Tendsto (fun n : ℕ ↦ 4 * (0.8 : ℝ) ^ n) atTop (𝓝 (4 * 0)) :=
      (tendsto_pow_atTop_nhds_zero_of_lt_one (by norm_num) (by norm_num)).const_mul 4
    rw [mul_zero, Metric.tendsto_atTop] at h2
    simpa only [h1, Real.dist_eq] using h2

end Gnosin
