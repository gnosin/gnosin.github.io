// Το πρόγραμμα του site: ποια μαθήματα και κεφάλαια υπάρχουν ή θα γραφτούν, και με ποια σειρά.
// Από εδώ γεμίζουν οι σελίδες των ενοτήτων και από εδώ παίρνει ο βοηθός (agent) τι να γράψει.
// Ό,τι δεν έχει ακόμη σελίδα εμφανίζεται μόνο του ως «ετοιμάζεται».
import type { Lang } from './pages';

type Text = Record<Lang, string>;

export interface Chapter {
  slug: string;
  title: Text;
  /** Τι καλύπτει το κεφάλαιο. Οδηγία για όποιον το γράφει· δεν φαίνεται στο site. */
  covers: string;
  /** Τι κινεί ο αναγνώστης στο διαδραστικό του κεφαλαίου. Ιδέα για όποιον το γράφει· δεν φαίνεται στο site. */
  interactive?: string;
  /** Στη χρήση υπολογιστή: για ποιο σύστημα ή πρόγραμμα γράφεται. Δεν φαίνεται στο site. */
  system?: string;
}

export interface Course {
  /** Φάκελος ή σελίδα κάτω από την ενότητα, π.χ. `calculus-1`. */
  slug: string;
  title: Text;
  summary: Text;
  /** Μαθήματα που χρειάζονται πριν, με όλη τη διαδρομή, π.χ. `mathematics/calculus-1`. */
  needs?: string[];
  chapters?: Chapter[];
}

export interface Stage {
  title?: Text;
  courses: Course[];
}

// Κεφάλαια σύμφωνα με το μάθημα ΜΕΜ-101 του Πανεπιστημίου Κρήτης.
const calculus1: Chapter[] = [
  {
    slug: 'numbers-and-functions',
    title: { en: 'Numbers and functions', el: 'Αριθμοί και συναρτήσεις' },
    covers:
      'Real numbers, intervals, absolute value; polynomials, rational functions, powers, exponentials, trigonometric functions; inverse functions, logarithm, inverse trigonometric functions. Do not use the supremum.',
    interactive:
      'Move and stretch a curve with sliders and watch its formula change. A second one fits the inverse functions: drag a point of a curve and see its mirror image across y = x.',
  },
  {
    slug: 'sequences',
    title: { en: 'Sequences', el: 'Ακολουθίες' },
    covers:
      'Limit of a sequence with the epsilon definition (find n0 from epsilon in simple cases); algebra of limits, squeeze theorem; bounded monotone sequences converge (no proof); the number e; recursive sequences.',
    interactive:
      'Choose epsilon and find the term from which all the rest stay inside the band. Include a sequence that never does, such as (-1)^n.',
  },
  {
    slug: 'limits',
    title: { en: 'Limits', el: 'Όρια' },
    covers:
      'Limit of a function with the epsilon-delta definition (find delta in simple cases); one-sided limits, limits at infinity; algebra of limits, squeeze theorem; sin(x)/x.',
    interactive:
      'Take an epsilon and look for a delta that keeps the curve inside the band. For |x|/x at 0 no delta works. The scene `epsilon-delta` is ready.',
  },
  {
    slug: 'continuity',
    title: { en: 'Continuity', el: 'Συνέχεια' },
    covers:
      'Continuity and kinds of discontinuity; bounded, extreme value and intermediate value theorems (no proofs), Bolzano; sign preservation; range and inverse of a strictly monotone continuous function.',
    interactive:
      'Trap a root: halve the interval again and again, and keep the half where the sign changes.',
  },
  {
    slug: 'derivative',
    title: { en: 'The derivative', el: 'Η παράγωγος' },
    covers:
      'Average and instantaneous rate of change, secant and tangent; definition as a limit; differentiable implies continuous (with proof), the converse fails; corner and vertical tangent.',
    interactive:
      'The secant turns into the tangent as h shrinks. Scene `secant`.',
  },
  {
    slug: 'differentiation-rules',
    title: { en: 'Differentiation rules', el: 'Κανόνες παραγώγισης' },
    covers:
      'Sum, product, quotient and chain rule; derivative of an inverse function; derivatives of the elementary functions; higher derivatives.',
    interactive:
      'Algebra step by step: pick the rule that fits at each step. There is no component for this yet. What can be drawn today is the product rule: a rectangle with sides u(x) and v(x) that grows by two strips and a tiny corner.',
  },
  {
    slug: 'mean-value-theorem',
    title: { en: 'The mean value theorem', el: 'Το θεώρημα μέσης τιμής' },
    covers:
      "Theorems of Fermat, Rolle, Lagrange and Cauchy; sign of the derivative and monotonicity; the two rules of l'Hôpital.",
    interactive:
      'Drag a line parallel to the chord until it touches the curve. The point where it touches is the c of the theorem.',
  },
  {
    slug: 'studying-functions',
    title: { en: 'Studying functions', el: 'Μελέτη συνάρτησης' },
    covers:
      'Local and global extrema, second derivative and convexity, inflection points, asymptotes; full study and sketch of a function; optimisation problems.',
    interactive:
      'Cut squares from the corners of a sheet of cardboard: drag the cut, watch the volume of the box and find the largest one.',
  },
  {
    slug: 'integral',
    title: { en: 'The integral', el: 'Το ολοκλήρωμα' },
    covers:
      'Riemann sums and the definite integral; continuous and monotone functions are integrable (no proofs); algebraic and order properties.',
    interactive:
      'Add rectangles until they come close to the area. The scene `riemann-sum` is ready.',
  },
  {
    slug: 'fundamental-theorem',
    title: { en: 'The fundamental theorem', el: 'Το θεμελιώδες θεώρημα' },
    covers:
      'Antiderivatives, the fundamental theorem of calculus; substitution, integration by parts, partial fractions; areas and volumes; simple improper integrals.',
    interactive:
      'Drag x: the area under the curve from a to x grows and draws its own graph, whose slope is the height of the curve.',
  },
  {
    slug: 'series',
    title: { en: 'Series', el: 'Σειρές' },
    covers:
      'Convergence and divergence; algebraic and order properties; series with non-negative terms; integral, condensation, absolute convergence, ratio, root and alternating series tests.',
    interactive:
      'Add the terms one at a time and guess which sums stay bounded: 1/n, 1/n^2, 1/2^n and an alternating series.',
  },
  {
    slug: 'taylor',
    title: { en: 'Power series and Taylor series', el: 'Δυναμοσειρές και σειρές Taylor' },
    covers:
      'Power series and interval of convergence; Taylor polynomials and their error; Taylor series of exp, sin, cos, ln(1+x) and arctan.',
    interactive:
      'Raise the degree and watch the polynomial hug the curve. The scene `taylor` is ready.',
  },
];

// Για κάθε κεφάλαιο: μία δουλειά που θέλει να κάνει ο αναγνώστης, όχι ένας κατάλογος από κουμπιά.
const files: Chapter[] = [
  {
    slug: 'find-your-files',
    title: { en: 'Find your files', el: 'Βρες τα αρχεία σου' },
    covers:
      'What a file and a folder are; File Explorer and the folders that are already there (Desktop, Documents, Downloads, Pictures); where a download goes; Save As and choosing the folder; finding a file by date and with search. Do not cover renaming, moving, deleting, file extensions or OneDrive settings.',
    system: 'Windows 11 and Windows 10, in tabs where the steps differ.',
  },
  {
    slug: 'organise-your-files',
    title: { en: 'Organise your files', el: 'Τακτοποίησε τα αρχεία σου' },
    covers:
      'New folder; names that you will understand in a year; copy, cut, paste and drag, and the difference between copying and moving; undo; delete and bring back from the Recycle Bin, and which deletions do not go there.',
    system: 'Windows 11 and Windows 10, in tabs where the steps differ.',
  },
  {
    slug: 'file-types',
    title: { en: 'File types', el: 'Είδη αρχείων' },
    covers:
      'What an extension is and how to show it; the usual types for text, pictures, sound and compressed files; Open with; extract a ZIP; why an unexpected program or script in an email is dangerous.',
    system: 'Windows 11 and Windows 10, in tabs where the steps differ.',
  },
  {
    slug: 'backups',
    title: { en: 'Backups', el: 'Αντίγραφα ασφαλείας' },
    covers:
      'What can go wrong and what a backup is; one copy on an external drive and one somewhere else; copying your folders to a USB drive and removing it safely; checking that the copy opens; why syncing alone is not a backup.',
    system: 'Windows 11 and Windows 10, in tabs where the steps differ.',
  },
];

export const curriculum: Record<string, Stage[]> = {
  basics: [
    {
      courses: [
        {
          slug: 'windows',
          title: { en: 'Windows', el: 'Windows' },
          summary: {
            en: 'Installation, first settings and everyday use of Windows.',
            el: 'Εγκατάσταση, βασικές ρυθμίσεις και καθημερινή χρήση των Windows.',
          },
        },
        {
          slug: 'files',
          title: { en: 'Files and folders', el: 'Αρχεία και φάκελοι' },
          summary: {
            en: 'Where your work is kept, how to find it again and how to back it up.',
            el: 'Πού αποθηκεύεται η δουλειά σου, πώς τη βρίσκεις ξανά και πώς κρατάς αντίγραφα.',
          },
          chapters: files,
        },
        {
          slug: 'office',
          title: { en: 'Office', el: 'Office' },
          summary: { en: 'Word, Excel and PowerPoint.', el: 'Word, Excel και PowerPoint.' },
        },
        {
          slug: 'internet-safety',
          title: { en: 'Safety on the internet', el: 'Ασφάλεια στο διαδίκτυο' },
          summary: {
            en: 'Passwords, two-step sign-in, and how to recognise a scam.',
            el: 'Κωδικοί, σύνδεση σε δύο βήματα και πώς αναγνωρίζεις μια απάτη.',
          },
        },
        {
          slug: 'linux',
          title: { en: 'Linux', el: 'Linux' },
          summary: { en: 'First steps and everyday use of Linux.', el: 'Πρώτα βήματα και καθημερινή χρήση του Linux.' },
        },
        {
          slug: 'open-source',
          title: { en: 'Open-source software', el: 'Ανοιχτό λογισμικό' },
          summary: {
            en: 'LibreOffice and other free tools for every day.',
            el: 'LibreOffice και άλλα ελεύθερα εργαλεία για κάθε μέρα.',
          },
        },
        {
          slug: 'ai-for-everyone',
          title: { en: 'AI for everyone', el: 'AI για όλους' },
          summary: {
            en: 'First steps with artificial intelligence in everyday life.',
            el: 'Πρώτα βήματα με την τεχνητή νοημοσύνη στην καθημερινότητα.',
          },
        },
      ],
    },
  ],

  mathematics: [
    {
      title: { en: 'Start here', el: 'Ξεκίνα από εδώ' },
      courses: [
        {
          slug: 'refresher',
          title: { en: 'School mathematics refresher', el: 'Επανάληψη σχολικών μαθηματικών' },
          summary: {
            en: 'Algebra, functions, trigonometry and exponentials, as far as the first university courses need them.',
            el: 'Άλγεβρα, συναρτήσεις, τριγωνομετρία και εκθετικά, όσα χρειάζονται τα πρώτα μαθήματα του πανεπιστημίου.',
          },
        },
        {
          slug: 'calculus-1',
          title: { en: 'Calculus I', el: 'Απειροστικός Λογισμός Ι' },
          summary: {
            en: 'Limits, derivatives, integrals and series for functions of one variable.',
            el: 'Όρια, παράγωγοι, ολοκληρώματα και σειρές για συναρτήσεις μιας μεταβλητής.',
          },
          chapters: calculus1,
        },
        {
          slug: 'linear-algebra',
          title: { en: 'Linear algebra', el: 'Γραμμική Άλγεβρα' },
          summary: {
            en: 'Systems of equations, matrices, vector spaces and linear maps.',
            el: 'Γραμμικά συστήματα, πίνακες, διανυσματικοί χώροι και γραμμικές απεικονίσεις.',
          },
        },
        {
          slug: 'probability',
          title: { en: 'Probability', el: 'Πιθανότητες' },
          summary: {
            en: 'Random variables, expected value and the distributions you meet most often.',
            el: 'Τυχαίες μεταβλητές, μέση τιμή και οι κατανομές που συναντάς πιο συχνά.',
          },
          needs: ['mathematics/calculus-1'],
        },
      ],
    },
    {
      title: { en: 'After the first courses', el: 'Μετά τα πρώτα μαθήματα' },
      courses: [
        {
          slug: 'calculus-2',
          title: { en: 'Calculus II', el: 'Απειροστικός Λογισμός ΙΙ' },
          summary: {
            en: 'Functions of several variables: partial derivatives, gradient, maxima and minima.',
            el: 'Συναρτήσεις πολλών μεταβλητών: μερικές παράγωγοι, κλίση, μέγιστα και ελάχιστα.',
          },
          needs: ['mathematics/calculus-1', 'mathematics/linear-algebra'],
        },
        {
          slug: 'calculus-3',
          title: { en: 'Calculus III', el: 'Απειροστικός Λογισμός ΙΙΙ' },
          summary: {
            en: 'Multiple integrals, curves and surfaces, and the theorems of Green, Stokes and Gauss.',
            el: 'Πολλαπλά ολοκληρώματα, καμπύλες και επιφάνειες, θεωρήματα Green, Stokes και Gauss.',
          },
          needs: ['mathematics/calculus-2'],
        },
        {
          slug: 'differential-equations',
          title: { en: 'Differential equations', el: 'Διαφορικές Εξισώσεις' },
          summary: {
            en: 'Equations that describe change, from population growth to oscillations.',
            el: 'Εξισώσεις που περιγράφουν τη μεταβολή, από την αύξηση πληθυσμού ως τις ταλαντώσεις.',
          },
          needs: ['mathematics/calculus-1', 'mathematics/linear-algebra'],
        },
        {
          slug: 'statistics',
          title: { en: 'Statistics', el: 'Στατιστική' },
          summary: {
            en: 'Estimation, confidence intervals, hypothesis tests and regression.',
            el: 'Εκτίμηση, διαστήματα εμπιστοσύνης, έλεγχοι υποθέσεων και παλινδρόμηση.',
          },
          needs: ['mathematics/probability'],
        },
        {
          slug: 'discrete-mathematics',
          title: { en: 'Discrete mathematics', el: 'Διακριτά Μαθηματικά' },
          summary: {
            en: 'Counting, graphs, recurrences and modular arithmetic for computer science.',
            el: 'Απαρίθμηση, γραφήματα, αναδρομικές σχέσεις και αριθμητική υπολοίπων για την πληροφορική.',
          },
        },
        {
          slug: 'numerical-analysis',
          title: { en: 'Numerical analysis', el: 'Αριθμητική Ανάλυση' },
          summary: {
            en: 'How a computer approximates roots, integrals and solutions of systems, and how large the error is.',
            el: 'Πώς ο υπολογιστής προσεγγίζει ρίζες, ολοκληρώματα και λύσεις συστημάτων, και πόσο μεγάλο είναι το σφάλμα.',
          },
          needs: ['mathematics/calculus-1', 'mathematics/linear-algebra'],
        },
      ],
    },
    {
      title: { en: 'Theory', el: 'Θεωρία' },
      courses: [
        {
          slug: 'foundations',
          title: { en: 'Foundations', el: 'Θεμέλια των Μαθηματικών' },
          summary: {
            en: 'Logic, sets and functions, and how to read and write a proof.',
            el: 'Λογική, σύνολα και συναρτήσεις, και πώς διαβάζεται και γράφεται μια απόδειξη.',
          },
        },
        {
          slug: 'analysis',
          title: { en: 'Real analysis', el: 'Ανάλυση' },
          summary: {
            en: 'Calculus again, this time with every theorem proved.',
            el: 'Ο Απειροστικός Λογισμός ξανά, αυτή τη φορά με όλες τις αποδείξεις.',
          },
          needs: ['mathematics/foundations', 'mathematics/calculus-1'],
        },
        {
          slug: 'algebra',
          title: { en: 'Abstract algebra', el: 'Άλγεβρα' },
          summary: { en: 'Groups, rings and fields.', el: 'Ομάδες, δακτύλιοι και σώματα.' },
          needs: ['mathematics/foundations', 'mathematics/linear-algebra'],
        },
      ],
    },
  ],

  'computer-science': [
    {
      title: { en: 'Start here', el: 'Ξεκίνα από εδώ' },
      courses: [
        {
          slug: 'python',
          title: { en: 'Programming with Python', el: 'Προγραμματισμός με Python' },
          summary: {
            en: 'Your first programs: variables, conditions, loops, functions and files.',
            el: 'Τα πρώτα σου προγράμματα: μεταβλητές, συνθήκες, επαναλήψεις, συναρτήσεις και αρχεία.',
          },
        },
        {
          slug: 'git',
          title: { en: 'Git and GitHub', el: 'Git και GitHub' },
          summary: {
            en: 'Keeping the history of your work and working on it with others.',
            el: 'Πώς κρατάς το ιστορικό της δουλειάς σου και πώς συνεργάζεσαι με άλλους.',
          },
        },
        {
          slug: 'algorithms',
          title: { en: 'Algorithms and data structures', el: 'Αλγόριθμοι και δομές δεδομένων' },
          summary: {
            en: 'How to organise data, and how to tell a fast solution from a slow one.',
            el: 'Πώς οργανώνεις δεδομένα και πώς ξεχωρίζεις μια γρήγορη λύση από μια αργή.',
          },
          needs: ['computer-science/python'],
        },
      ],
    },
    {
      title: { en: 'How computers work', el: 'Πώς δουλεύουν οι υπολογιστές' },
      courses: [
        {
          slug: 'architecture',
          title: { en: 'Computer architecture', el: 'Αρχιτεκτονική υπολογιστών' },
          summary: {
            en: 'What happens inside: bits, processor and memory.',
            el: 'Τι γίνεται εκεί μέσα: bits, επεξεργαστής και μνήμη.',
          },
        },
        {
          slug: 'operating-systems',
          title: { en: 'Operating systems', el: 'Λειτουργικά συστήματα' },
          summary: {
            en: 'How many programs share one computer without getting in each other’s way.',
            el: 'Πώς μοιράζονται πολλά προγράμματα έναν υπολογιστή χωρίς να ενοχλεί το ένα το άλλο.',
          },
          needs: ['computer-science/architecture'],
        },
        {
          slug: 'networks',
          title: { en: 'Networks', el: 'Δίκτυα' },
          summary: {
            en: 'What happens from the moment you type an address until the page opens.',
            el: 'Τι γίνεται από τη στιγμή που γράφεις μια διεύθυνση μέχρι να ανοίξει η σελίδα.',
          },
        },
        {
          slug: 'databases',
          title: { en: 'Databases', el: 'Βάσεις δεδομένων' },
          summary: {
            en: 'Storing data so that it can be searched safely and quickly, with SQL.',
            el: 'Πώς αποθηκεύονται τα δεδομένα ώστε να τα βρίσκεις γρήγορα και με ασφάλεια, με SQL.',
          },
          needs: ['computer-science/python'],
        },
        {
          slug: 'security',
          title: { en: 'Security', el: 'Ασφάλεια' },
          summary: {
            en: 'Encryption, common attacks and how to write software that withstands them.',
            el: 'Κρυπτογράφηση, συνηθισμένες επιθέσεις και πώς γράφεται λογισμικό που τις αντέχει.',
          },
          needs: ['computer-science/networks'],
        },
      ],
    },
  ],

  ai: [
    {
      title: { en: 'Using AI', el: 'Χρήση της AI' },
      courses: [
        {
          slug: 'fundamentals',
          title: { en: 'Fundamentals', el: 'Θεμελιώδη' },
          summary: {
            en: 'The basic ideas of artificial intelligence and language models.',
            el: 'Οι βασικές έννοιες της Τεχνητής Νοημοσύνης και των γλωσσικών μοντέλων.',
          },
        },
        {
          slug: 'practical-use',
          title: { en: 'Practical use', el: 'Πρακτική χρήση' },
          summary: {
            en: 'Using AI efficiently, economically and with a critical eye.',
            el: 'Πώς χρησιμοποιούμε την AI αποδοτικά, οικονομικά και με κριτική σκέψη.',
          },
        },
        {
          slug: 'programming-tools',
          title: { en: 'Programming tools', el: 'Εργαλεία προγραμματισμού' },
          summary: {
            en: 'APIs, Claude Code, VS Code, GitHub and the tools around them.',
            el: 'API, Claude Code, VS Code, GitHub και οικοσύστημα εργαλείων.',
          },
        },
        {
          slug: 'research',
          title: { en: 'AI for researchers', el: 'AI για ερευνητές' },
          summary: {
            en: 'Working with AI in academic research, with a focus on integrity.',
            el: 'Ροές εργασίας με AI για ακαδημαϊκή έρευνα, με έμφαση στην ακεραιότητα.',
          },
        },
      ],
    },
    {
      title: { en: 'How it works', el: 'Πώς λειτουργεί' },
      courses: [
        {
          slug: 'machine-learning',
          title: { en: 'Machine learning', el: 'Μηχανική μάθηση' },
          summary: {
            en: 'Learning from data: regression, classification and how to judge a model.',
            el: 'Μάθηση από δεδομένα: παλινδρόμηση, ταξινόμηση και πώς κρίνεται ένα μοντέλο.',
          },
          needs: ['computer-science/python', 'mathematics/linear-algebra', 'mathematics/probability'],
        },
        {
          slug: 'neural-networks',
          title: { en: 'Neural networks', el: 'Νευρωνικά δίκτυα' },
          summary: {
            en: 'From one neuron to the transformer, and how a network is trained.',
            el: 'Από τον έναν νευρώνα ως τον transformer, και πώς εκπαιδεύεται ένα δίκτυο.',
          },
          needs: ['ai/machine-learning', 'mathematics/calculus-2'],
        },
        {
          slug: 'training',
          title: { en: 'Training a model', el: 'Εκπαιδεύοντας μοντέλο' },
          summary: {
            en: 'A step-by-step series on training and adapting language models.',
            el: 'Σειρά «βήμα βήμα» για την εκπαίδευση και προσαρμογή γλωσσικών μοντέλων.',
          },
          needs: ['ai/neural-networks'],
        },
        {
          slug: 'agents',
          title: { en: 'Agents', el: 'Agents' },
          summary: {
            en: 'Programs in which a model plans steps and uses tools on its own.',
            el: 'Προγράμματα όπου το μοντέλο σχεδιάζει βήματα και χρησιμοποιεί μόνο του εργαλεία.',
          },
          needs: ['computer-science/python'],
        },
      ],
    },
  ],
};

/** Βρίσκει ένα μάθημα από τη διαδρομή του, π.χ. `mathematics/calculus-1`. */
export function findCourse(path: string): Course {
  const [section, slug] = path.split('/');
  const course = curriculum[section]?.flatMap((stage) => stage.courses).find((c) => c.slug === slug);
  if (!course) throw new Error(`Το μάθημα «${path}» δεν υπάρχει στο src/data/curriculum.ts`);
  return course;
}
