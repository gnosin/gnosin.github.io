---
title: Glossary
description: Terms of AI, mathematics and computer basics in English and Greek.
---

The words we use in the guides, in both languages. Greek terminology for AI is not settled yet, so the [Greek version of this page](/el/glossary/) also lists alternatives. Suggestions are welcome.

## Artificial intelligence

| English | Greek | Short definition |
|---|---|---|
| Artificial intelligence (AI) | Τεχνητή νοημοσύνη (ΤΝ) | Systems that do tasks which normally need human intelligence. |
| Machine learning | Μηχανική μάθηση | Methods in which a system learns from data instead of explicit rules. |
| Large language model (LLM) | Μεγάλο γλωσσικό μοντέλο | A model trained on a large amount of text that produces text. |
| Token | Token (διακριτικό) | The unit of text that a model processes. |
| Context window | Παράθυρο πλαισίου | The largest amount of text a model can see in one call. |
| Hallucination | Παραίσθηση, επινοημένη απάντηση | An answer that sounds convincing but is inaccurate or made up. |
| Prompt | Εντολή | The text of instructions given to a model. |
| Fine-tuning | Λεπτομερής ρύθμιση | Further training of a pre-trained model on special data. |
| Retrieval-augmented generation (RAG) | Ανάκτηση-επαυξημένη παραγωγή | The model looks up relevant documents before it answers. |
| API | Διεπαφή προγραμματισμού εφαρμογών | A way to call a model from your own program. |

## Mathematics

| English | Greek | Short definition |
|---|---|---|
| Function | Συνάρτηση | A rule that gives exactly one output for every input. |
| Interval | Διάστημα | All the real numbers between two ends. |
| Absolute value | Απόλυτη τιμή | The distance of a number from 0. |
| Triangle inequality | Τριγωνική ανισότητα | The absolute value of a sum is at most the sum of the absolute values. |
| Domain | Πεδίο ορισμού | The inputs that a function accepts. |
| Range | Σύνολο τιμών | The values that a function gives. |
| One-to-one function | Συνάρτηση ένα προς ένα (1-1) | A function that gives different values to different inputs. |
| Inverse function | Αντίστροφη συνάρτηση | The function that takes a value of f back to its input. |
| Logarithm | Λογάριθμος | The exponent to which the base is raised to get a number. |
| Sequence | Ακολουθία | A list of numbers without end, one term for each positive whole number. |
| Convergence of a sequence | Σύγκλιση ακολουθίας | From some position on, the terms stay as close to one number as we like. |
| Monotone sequence | Μονότονη ακολουθία | A sequence that is increasing or decreasing. |
| Bounded sequence | Φραγμένη ακολουθία | A sequence whose terms all stay between two numbers. |
| Recursive sequence | Αναδρομική ακολουθία | A sequence in which each term is calculated from the ones before. |
| The number e | Ο αριθμός e | The limit of (1 + 1/n)^n, about 2.71828. |
| Slope | Κλίση | How much a line rises for each unit it moves to the right. |
| Limit | Όριο | The value that a quantity gets as close to as we like. |
| One-sided limit | Πλευρικό όριο | The limit when the point is approached only from the left or only from the right. |
| Squeeze theorem | Κριτήριο παρεμβολής | A function trapped between two with the same limit has that limit too. |
| Sigmoid function | Σιγμοειδής συνάρτηση | A function with values between 0 and 1 whose graph has the shape of an S. |
| Continuous function | Συνεχής συνάρτηση | A function whose value at each point equals its limit there. |
| Bisection | Διχοτόμηση | Halving an interval again and again, keeping the half where the sign changes. |
| Sign preservation theorem | Θεώρημα διατήρησης προσήμου | A continuous function that is positive or negative at a point keeps that sign near it. |
| Bolzano's theorem | Θεώρημα Bolzano | A continuous function with opposite signs at the ends of an interval has a root inside it. |
| Intermediate value theorem | Θεώρημα ενδιάμεσων τιμών | A continuous function on an interval takes every value between its values at the ends. |
| Extreme value theorem | Θεώρημα μέγιστης και ελάχιστης τιμής | A continuous function on a closed interval has a largest and a smallest value. |
| Strictly monotone function | Γνησίως μονότονη συνάρτηση | A function that is strictly increasing or strictly decreasing. |
| Discontinuity | Ασυνέχεια | A point of the domain where a function is not continuous. |
| Difference quotient | Λόγος μεταβολής | The change of a function divided by the change of its variable. |
| Secant line | Τέμνουσα | A line through two points of a curve. |
| Tangent line | Εφαπτομένη | The line that the secants approach as the two points come together. |
| Derivative | Παράγωγος | The limit of the difference quotient, that is, the slope of the tangent line. |
| Differentiable function | Παραγωγίσιμη συνάρτηση | A function that has a derivative at each point. |
| Gradient descent | Κατάβαση κλίσης | A method that looks for a minimum by taking small steps against the slope. |
| Product rule | Κανόνας του γινομένου | The derivative of uv is u'v + uv'. |
| Quotient rule | Κανόνας του πηλίκου | The derivative of u/v is (u'v − uv')/v², where v is not 0. |
| Chain rule | Κανόνας της αλυσίδας | The derivative of a composition is the outer derivative times the inner one. |
| Second derivative | Δεύτερη παράγωγος | The derivative of the derivative. |
| Backpropagation | Οπισθοδιάδοση | The method that applies the chain rule from the output of a network back to its input. |
| Chord | Χορδή | The line segment that joins two points of a curve. |
| Fermat's theorem | Θεώρημα Fermat | At a highest or lowest point inside an interval, a derivative that exists is 0. |
| Rolle's theorem | Θεώρημα Rolle | If a function has equal values at the ends, its derivative is 0 somewhere between. |
| Mean value theorem | Θεώρημα μέσης τιμής | Somewhere in the interval the tangent is parallel to the chord. |
| Cauchy's mean value theorem | Θεώρημα Cauchy | The quotient of the changes of two functions equals the quotient of their derivatives at one point. |
| L'Hôpital's rules | Κανόνες de l'Hôpital | For limits of the form 0/0 or ∞/∞, differentiate the top and the bottom separately. |
| Critical point | Κρίσιμο σημείο | A point with an open interval around it in the domain, where the derivative is 0 or does not exist. |
| Extremum | Ακρότατο | A maximum or a minimum of a function. |
| Convex function | Κυρτή συνάρτηση | A function whose derivative is strictly increasing, so that its graph bends upwards. |
| Concave function | Κοίλη συνάρτηση | A function whose derivative is strictly decreasing, so that its graph bends downwards. |
| Inflection point | Σημείο καμπής | A point with a tangent where a function changes from convex to concave, or back. |
| Asymptote | Ασύμπτωτη | A line that a graph gets as close to as we like, far up, far down or far to one side. |
| Riemann sum | Άθροισμα Riemann | The sum of value times width over the pieces of an interval. |
| Integrable function | Ολοκληρώσιμη συνάρτηση | A function whose Riemann sums approach one number as the pieces become narrow. |
| Definite integral | Ορισμένο ολοκλήρωμα | The number that the Riemann sums approach. |
| Limits of integration | Όρια ολοκλήρωσης | The numbers a and b, the ends from which and to which we integrate. |
| Density | Πυκνότητα | A curve whose integral over an interval gives the probability that the value lands there. |
| Antiderivative | Παράγουσα (αρχική συνάρτηση) | A continuous function whose derivative, inside the interval, is the given function. |
| Indefinite integral | Αόριστο ολοκλήρωμα | All the antiderivatives of a function on an interval, taken together. |
| Fundamental theorem of calculus | Θεμελιώδες θεώρημα του λογισμού | Integration and differentiation undo each other. |
| Integration by substitution | Ολοκλήρωση με αντικατάσταση | The chain rule read backwards. |
| Integration by parts | Ολοκλήρωση κατά παράγοντες | The product rule read backwards. |
| Improper integral | Γενικευμένο ολοκλήρωμα | An integral over an endless interval or with an unbounded function, defined as a limit. |
| Exponential density | Εκθετική πυκνότητα | The density λ·e^(−λ·t) for t ≥ 0, a model for waiting times. |
| Series | Σειρά | A sum with infinitely many terms. |
| Partial sum | Μερικό άθροισμα | The total of the first N terms of a series. |
| Geometric series | Γεωμετρική σειρά | A series in which each term is the one before times the same number. |
| Harmonic series | Αρμονική σειρά | The series 1 + 1/2 + 1/3 + …, which diverges. |
| Comparison test | Κριτήριο σύγκρισης | With terms that are never negative, a series whose terms are at most those of a convergent one converges. |
| Integral test | Κριτήριο του ολοκληρώματος | Compares a series with the improper integral of a decreasing function. |
| Condensation test | Κριτήριο συμπύκνωσης | With decreasing terms, it is enough to look at the terms at positions 1, 2, 4, 8 and so on. |
| Absolute convergence | Απόλυτη σύγκλιση | The series of the absolute values converges too. |
| Conditional convergence | Σύγκλιση υπό συνθήκη | The series converges, but the series of the absolute values does not. |
| Alternating series | Εναλλάσσουσα σειρά | A series whose terms are positive and negative in turn. |
| Alternating series test | Κριτήριο Leibniz | An alternating series converges if the sizes of its terms decrease to 0. |
| Ratio test | Κριτήριο λόγου | Decides convergence from the limit of the ratio of neighbouring terms. |
| Root test | Κριτήριο ρίζας | Decides convergence from the limit of the n-th root of the term. |
| Taylor polynomial | Πολυώνυμο Taylor | The polynomial with the same value and first n derivatives as a function at a point. |
| Taylor's theorem | Θεώρημα Taylor | Gives the error of a Taylor polynomial through the next derivative at some point in between. |
| Remainder | Υπόλοιπο | The difference between a function and its Taylor polynomial. |
| Power series | Δυναμοσειρά | A series whose terms are the powers of x − a, each with its coefficient. |
| Radius of convergence | Ακτίνα σύγκλισης | The distance from the centre within which a power series converges and beyond which it diverges. |
| Interval of convergence | Διάστημα σύγκλισης | All the x for which a power series converges. |
| Taylor series | Σειρά Taylor | The power series whose coefficients come from the derivatives of a function at a point. |

## Computer basics

| English | Greek | Short definition |
|---|---|---|
| File | Αρχείο | One piece of saved work with a name, such as a letter or a photo. |
| Folder | Φάκελος | It holds files and other folders. |
| File Explorer | Εξερεύνηση αρχείων | The Windows program that shows folders and what is in them. |
| Drive | Μονάδα | A place that stores files, such as the disk inside your computer or a USB stick. |
| Recycle Bin | Κάδος Ανακύκλωσης | Where deleted files usually go, until you restore them or the bin is emptied. |
| Extension | Επέκταση | The dot and letters at the end of a file name, such as `.txt`, that show its type. |
| ZIP file | Αρχείο ZIP | A compressed file that packs one or more files together. |
| Macro | Μακροεντολή | A small program inside a document. |
| Backup | Αντίγραφο ασφαλείας | A second copy of your files, kept apart from the first, for when the first is lost. |
| Sync | Συγχρονισμός | Keeping files the same in two places, such as your computer and the internet, so a change reaches both. |
| Ransomware | Ransomware (λυτρισμικό) | A harmful program that locks your files and asks for money. |
