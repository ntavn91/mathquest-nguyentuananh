/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { QuestionVariant, QuestionOption } from '../types/game';

export interface Grade9VocabItem {
  word: string;
  pos: string;
  def: string;
}

export interface Grade9Lesson {
  id: number;
  category: string;
  categoryLabel: string;
  en: string;
  vocab: Grade9VocabItem[];
}

const CATEGORY_LABELS: Record<string, string> = {
  systems: 'Linear Systems',
  inequalities: 'Equations & Inequalities',
  radicals: 'Radicals & Roots',
  trig: 'Trigonometry',
  circles: 'Circles & Polygons',
  quadratics: 'Quadratics & Viète',
  stats: 'Statistics & Probability',
  solids: 'Cylinder, Cone & Sphere',
};

type RawLessonTuple = {
  id: number;
  category: string;
  en: string;
  items: [string, string, string][];
};

const RAW_GRADE9_LESSONS: RawLessonTuple[] = [
  {
    id: 1, category: "systems", en: "Concept of Equations and Systems of Two Linear Equations in Two Variables",
    items: [
      ["equation", "noun", "A mathematical statement asserting equality, such as x + y = 17 representing the total number of fruits."],
      ["linear equation", "noun phrase", "A first-degree equation in two variables having the general form ax + by = c."],
      ["variable", "noun", "An unknown letter such as x or y in the equation 2x - y = 3."],
      ["system of equations", "noun phrase", "Two or more equations considered together, such as x + y = 17 and 10x + 3y = 100."],
      ["constant", "noun", "Fixed numerical letters a, b, and c in the general equation ax + by = c."],
      ["solution", "noun", "A pair of values satisfying an equation, such as (2; -1) for 4x + 3y = 5."],
      ["coefficient", "noun", "The numerical factor multiplying a variable, such as 4 in 4x + 3y."],
      ["unknown", "noun", "An undetermined quantity represented by variables x and y in a word problem."],
      ["pair of numbers", "noun phrase", "An ordered pair (x; y) representing each solution of a two-variable equation."],
      ["coordinate plane", "noun phrase", "A two-dimensional grid where linear equations and their intersections are plotted."],
      ["axis", "noun", "One of the two perpendicular reference lines (x-axis and y-axis) on a plane."],
      ["origin", "noun", "The point O(0; 0) where the horizontal and vertical axes intersect."],
      ["straight line", "noun phrase", "The geometric graph of a linear equation such as x + 2y = 3."],
      ["intersection", "noun", "The single crossing point of two lines representing the unique solution of a system."],
      ["parallel", "adjective", "Describing two lines that never meet, representing a system with no solution."],
      ["coincident", "adjective", "Describing two lines that overlap completely and share infinitely many points."],
      ["infinitely many", "adjective phrase", "Describing an endless number of solutions, such as for x + 2y = 5."],
      ["unique", "adjective", "Being the one and only solution of a system of intersecting lines."],
      ["no solution", "phrase", "The outcome when a system of parallel lines never intersects."],
      ["represent", "verb", "To depict each solution geometrically as a point in the coordinate plane."],
    ],
  },
  {
    id: 2, category: "systems", en: "Solving Systems of Two Linear Equations in Two Variables",
    items: [
      ["system of linear equations", "noun phrase", "A pair of first-degree equations in two variables solved together, such as x + y = 3 and 2x - 3y = 1."],
      ["linear equation", "noun phrase", "An equation of the general form ax + by = c."],
      ["variable", "noun", "One of the unknown letters x and y to be found in a system."],
      ["coefficient", "noun", "The numerical multiplier of a variable, such as 5 for x and -7 for y in 5x - 7y = 9."],
      ["constant", "noun", "The standalone term c in the linear equation ax + by = c."],
      ["substitution method", "noun phrase", "Solving a system by expressing one variable from an equation and substituting it into the other."],
      ["elimination method", "noun phrase", "Solving a system by adding or subtracting equations to eliminate one variable."],
      ["solution", "noun", "The ordered pair (2, 1) satisfying both equations in the system."],
      ["unique solution", "noun phrase", "The single ordered pair obtained when two lines intersect at exactly one point."],
      ["infinitely many solutions", "noun phrase", "The result when two linear equations represent the exact same line."],
      ["no solution", "noun phrase", "The result when parallel lines never meet."],
      ["substitute", "verb", "To replace a variable with an expression or value, such as substituting y = 1 to find x."],
    ],
  },
  {
    id: 3, category: "systems", en: "Solving Word Problems by Setting Up a System of Equations",
    items: [
      ["word problem", "noun phrase", "A real-life or narrative math problem solved by translating text into equations."],
      ["set up", "phrasal verb", "To establish or formulate a system of equations representing relationships between quantities."],
      ["variable", "noun", "A letter such as x or y chosen to represent unknown quantities of copper and zinc."],
      ["unknown", "noun", "An undetermined quantity represented by a chosen variable."],
      ["condition", "noun", "A mathematical restriction placed on variables, such as x and y being positive integers."],
      ["express", "verb", "To write a quantity such as total alloy volume in terms of x and y."],
      ["quantity", "noun", "A measurable amount in a word problem represented using variables."],
      ["relationship", "noun", "The mathematical connection between variables expressed through equations."],
      ["system of equations", "noun phrase", "A pair of equations solved together to determine both unknowns."],
      ["solve", "verb", "To compute the numerical values of x and y satisfying the system."],
    ],
  },
  {
    id: 4, category: "inequalities", en: "Equations Reducible to a Linear Equation in One Variable",
    items: [
      ["reducible equation", "noun phrase", "A complex equation that can be transformed into first-degree linear equations."],
      ["product equation", "noun phrase", "An equation written as a product of factors equal to zero, such as (2x + 1)(3x - 1) = 0."],
      ["equation with variables in the denominator", "noun phrase", "A fractional equation containing unknowns in one or more denominators."],
      ["defined condition", "noun phrase", "The restriction on x ensuring no denominator equals zero, such as x ≠ 1."],
      ["factor", "noun", "Each individual algebraic expression set equal to zero in a product equation."],
      ["factorization", "noun", "Rewriting an expression as a product of factors, such as x^2 - x = x(x - 1)."],
      ["denominator", "noun", "The bottom expression of an algebraic fraction."],
      ["numerator", "noun", "The top expression of an algebraic fraction equated to zero after clearing denominators."],
      ["common denominator", "noun phrase", "A shared multiple of all denominators in an equation, such as (x - 1)(x + 1)."],
      ["clear denominators", "verb phrase", "Multiplying both sides of an equation by the common denominator to remove fractions."],
      ["extraneous solution", "noun phrase", "A candidate root that is rejected because it violates the defined condition."],
      ["solution", "noun", "A valid value of x that satisfies both the equation and its defined condition."],
      ["no solution", "phrase", "The outcome when all candidate roots are rejected."],
      ["simplify", "verb", "To combine like terms and reduce an algebraic expression."],
      ["value", "noun", "A specific number substituted back into an equation to verify a solution."],
    ],
  },
  {
    id: 5, category: "inequalities", en: "Inequalities and Their Properties",
    items: [
      ["inequality", "noun", "A mathematical statement comparing two expressions using <, >, ≤, or ≥."],
      ["left-hand side", "noun phrase", "The expression positioned to the left of the inequality sign, such as 3x + 5 in 3x + 5 > 12."],
      ["right-hand side", "noun phrase", "The expression positioned to the right of the inequality sign, such as 0 in a^2 + 1 > 0."],
      ["greater than", "prepositional phrase", "The strict inequality relation > showing 2024 is larger than 1954."],
      ["less than", "prepositional phrase", "The strict inequality relation < showing -34.22 is smaller than -27."],
      ["greater than or equal to", "phrase", "The relation ≥ meaning at least, such as age x ≥ 16."],
      ["less than or equal to", "phrase", "The relation ≤ meaning at most, such as bus capacity y ≤ 45."],
      ["same direction", "noun phrase", "Describing two inequalities that share the same inequality symbol, like 1 < 2 and -3 < -2."],
      ["opposite direction", "noun phrase", "Describing two inequalities whose signs point in opposite ways, like 1 < 2 and -2 > -3."],
      ["transitive property", "noun phrase", "The rule stating that if a < b and b < c, then a < c."],
      ["addition property", "noun phrase", "Adding the same number to both sides of an inequality preserves its direction."],
      ["multiplication property", "noun phrase", "Multiplying both sides by a positive number keeps the sign, while a negative number reverses it."],
      ["positive number", "noun phrase", "A number greater than zero; multiplying by it leaves the inequality direction unchanged."],
      ["negative number", "noun phrase", "A number less than zero; multiplying by it flips the inequality sign."],
      ["number line", "noun phrase", "A horizontal line where smaller numbers always lie to the left of larger numbers."],
    ],
  },
  {
    id: 6, category: "inequalities", en: "Linear Inequalities in One Variable",
    items: [
      ["linear inequality in one variable", "noun phrase", "A first-degree inequality of the form ax + b < 0 (or >, ≤, ≥) with a ≠ 0."],
      ["variable", "noun", "The single unknown letter x in an inequality such as 7x + 18 ≤ 100."],
      ["left-hand side", "noun phrase", "The algebraic expression on the left of the inequality symbol, such as 3x + 8."],
      ["right-hand side", "noun phrase", "The expression or constant on the right of the inequality symbol."],
      ["solution of an inequality", "noun phrase", "Any value of x that makes the inequality statement true."],
      ["solve", "verb", "To find the complete set of all solutions of an inequality."],
      ["properties of inequalities", "noun phrase", "Rules applied to perform step-by-step transformations on inequalities."],
      ["add to both sides", "verb phrase", "Adding the same term to both sides to isolate the variable term."],
      ["multiply both sides", "verb phrase", "Multiplying both sides of an inequality by a non-zero number."],
      ["divide both sides", "verb phrase", "Dividing both sides by a coefficient to find the range of x."],
      ["coefficient", "noun", "The numerical factor multiplying the variable, such as -2 in -2x - 4 > 0."],
      ["reverse the inequality sign", "verb phrase", "Flipping the direction of < or > when multiplying or dividing by a negative number."],
      ["simplify", "verb", "To combine like terms on each side before solving an inequality."],
      ["interest rate", "noun phrase", "The annual percentage rate applied to a savings deposit in financial word problems."],
      ["payload", "noun", "The maximum cargo weight a truck can safely carry without exceeding a limit."],
    ],
  },
  {
    id: 7, category: "radicals", en: "Square Roots and Quadratic Radicals",
    items: [
      ["square root", "noun", "A number whose square equals a given positive number; positive numbers have two opposite square roots."],
      ["arithmetic square root", "noun phrase", "The unique non-negative square root of a non-negative number, such as √81 = 9."],
      ["quadratic radical", "noun phrase", "An algebraic expression containing a variable under a square root sign, written √A."],
      ["radicand", "noun", "The expression placed underneath the square root sign, such as 2x + 1 in √(2x + 1)."],
      ["defined condition", "noun phrase", "The condition requiring the radicand of a quadratic radical to be non-negative (A ≥ 0)."],
      ["non-negative", "adjective", "Greater than or equal to zero (≥ 0), required for any radicand under a real square root."],
      ["absolute value", "noun phrase", "The non-negative magnitude |a| appearing in the identity √(a^2) = |a|."],
      ["identity", "noun", "The fundamental rule √(A^2) = |A| used to simplify quadratic radicals."],
      ["simplify", "verb", "To rewrite a radical expression in simpler form using identities and conditions."],
      ["square root extraction", "noun phrase", "The mathematical operation of finding the arithmetic square root of a number."],
      ["multiplication", "noun", "The property allowing √a · √b to be written as √(ab) for non-negative a, b."],
      ["division", "noun", "The property allowing √a / √b to be written as √(a/b) for a ≥ 0 and b > 0."],
      ["conjugate expression", "noun phrase", "An expression like √a - b paired with √a + b to clear radicals from a denominator."],
      ["hypotenuse", "noun", "The longest side of a right triangle expressed as BC = √(AB^2 + AC^2)."],
      ["kinetic energy", "noun phrase", "Energy of motion used in physics formulas like speed v = √(2E / m)."],
    ],
  },
  {
    id: 8, category: "radicals", en: "Square Root Extraction with Multiplication and Division",
    items: [
      ["square root", "noun", "The value whose square gives the original non-negative number, such as √81 = 9."],
      ["square root extraction", "noun phrase", "The inverse operation of squaring a non-negative number."],
      ["multiplication", "noun", "The operation combined with root extraction via √(AB) = √A · √B."],
      ["division", "noun", "The operation combined with root extraction via √(A/B) = √A / √B."],
      ["product", "noun", "The result of multiplying two non-negative expressions under a single radical."],
      ["quotient", "noun", "The ratio A/B whose square root equals the quotient of their individual roots."],
      ["non-negative expression", "noun phrase", "An algebraic expression A ≥ 0 required for product and quotient root rules."],
      ["simplify", "verb", "To reduce an expression like √(5x) · √(20x) into 10x for x ≥ 0."],
      ["factor", "noun", "A prime or algebraic multiplier used when factoring a radicand to extract roots."],
      ["radicand", "noun", "The expression underneath the radical sign, such as 25a^2b^2."],
      ["decimal fraction", "noun phrase", "Rewriting a decimal like 1.69 as 169/100 to extract its square root easily."],
      ["ratio", "noun", "A comparison of two quantities, such as new voltage to original voltage."],
      ["power", "noun", "Electrical power P measured in Watts (W) in the formula U = √(PR)."],
      ["voltage", "noun", "Electrical potential U measured in Volts (V), calculated via U = √(PR)."],
      ["resistance", "noun", "Electrical resistance R measured in Ohms in a direct current circuit."],
    ],
  },
  {
    id: 9, category: "radicals", en: "Simple Transformations and Simplification of Radical Expressions",
    items: [
      ["simple transformation", "noun phrase", "Basic algebraic steps used to rewrite and simplify expressions containing square roots."],
      ["simplification", "noun", "Reducing a radical expression into its cleanest, shortest equivalent form."],
      ["take factors out of a radical", "verb phrase", "Rewriting √(a^2 · b) as |a|√b for b ≥ 0."],
      ["bring factors into a radical", "verb phrase", "Rewriting a√b inside a single radical sign while preserving the sign of a."],
      ["rationalize the denominator", "verb phrase", "Eliminating square roots from the denominator of a fraction."],
      ["conjugate expression", "noun phrase", "The paired expression √a - b used to rationalize a denominator containing √a + b."],
      ["radicand", "noun", "The algebraic expression inside the square root symbol, such as x^2 + 1."],
      ["similar radicals", "noun phrase", "Radicals with the same index and radicand that can be combined, like 3√2 + 5√2 = 8√2."],
      ["absolute value", "noun phrase", "Used in √(a^2) = |a| to guarantee a non-negative result."],
      ["eliminate", "verb", "To cancel out common factors or remove radicals from denominators."],
      ["multiply both the numerator and the denominator", "verb phrase", "Multiplying top and bottom of a fraction by the same non-zero factor to rationalize."],
      ["non-negative expression", "noun phrase", "An expression ≥ 0 required for real square root transformations."],
      ["defined condition", "noun phrase", "The domain restriction stated before simplifying any algebraic radical."],
      ["simplify", "verb", "To combine similar radicals such as 2√3 - √75 + 3√27 into 6√3."],
      ["identity", "noun", "An algebraic formula such as a^2 - b^2 = (a - b)(a + b) used to factor radicals."],
    ],
  },
  {
    id: 10, category: "radicals", en: "Cube Roots and Cubic Radicals",
    items: [
      ["cube root", "noun", "The unique number x whose cube equals a given real number a (x^3 = a), such as ∛8 = 2."],
      ["cubic radical", "noun phrase", "An algebraic expression of the form ∛A containing a variable under a cube root."],
      ["index", "noun", "The small raised number 3 in the radical symbol ∛a."],
      ["cube root extraction", "noun phrase", "The operation of finding the cube root of a number."],
      ["volume", "noun", "The three-dimensional capacity of a cube with edge x, given by V = x^3."],
      ["cube", "noun", "A 3D solid with six congruent square faces, or raising a number to the third power."],
      ["edge", "noun", "One of the line segments bounding a cube, found as x = ∛V."],
      ["algebraic expression", "noun phrase", "The polynomial or expression A inside a cubic radical ∛A."],
      ["value", "noun", "The numerical result obtained by evaluating a cubic radical at a given x."],
      ["simplify", "verb", "To reduce a cubic radical using identities like ∛((x + 1)^3) = x + 1."],
      ["identity", "noun", "The rule ∛(A^3) = A valid for every real expression A."],
      ["cube of a sum", "noun phrase", "The expansion (a + b)^3 = a^3 + 3a^2b + 3ab^2 + b^3."],
      ["cube of a difference", "noun phrase", "The expansion (a - b)^3 = a^3 - 3a^2b + 3ab^2 - b^3."],
      ["real number", "noun phrase", "Any rational or irrational number; every real number has a unique cube root."],
      ["unique", "adjective", "Existing as the single cube root for any positive, zero, or negative real number."],
    ],
  },
  {
    id: 11, category: "trig", en: "Trigonometric Ratios of an Acute Angle",
    items: [
      ["acute angle", "noun phrase", "An angle measuring greater than 0° and less than 90°, such as the two non-right angles of a right triangle."],
      ["opposite side", "noun phrase", "The leg directly across from a given acute angle in a right triangle."],
      ["adjacent side", "noun phrase", "The leg next to a given acute angle in a right triangle."],
      ["hypotenuse", "noun", "The longest side of a right triangle, opposite the 90° angle."],
      ["trigonometric ratio", "noun phrase", "A ratio of two sides of a right triangle (sin, cos, tan, cot) determined by an acute angle."],
      ["sine", "noun", "The trigonometric ratio of the opposite side to the hypotenuse."],
      ["cosine", "noun", "The trigonometric ratio of the adjacent side to the hypotenuse."],
      ["tangent", "noun", "The trigonometric ratio of the opposite side to the adjacent side."],
      ["cotangent", "noun", "The trigonometric ratio of the adjacent side to the opposite side (1 / tan α)."],
      ["complementary angles", "noun phrase", "Two angles summing to 90°; the sine of one equals the cosine of the other."],
      ["trigonometric value", "noun phrase", "The exact or decimal value of sin, cos, tan, or cot for a given angle like 30°, 45°, or 60°."],
      ["degree", "noun", "The primary unit of angle measure, denoted by °."],
      ["minute", "noun", "An angular subunit equal to 1/60 of a degree, denoted by ′."],
      ["second", "noun", "An angular subunit equal to 1/60 of a minute, denoted by ″."],
      ["slope angle", "noun phrase", "The angle of inclination of a road or wheelchair ramp above the horizontal."],
    ],
  },
  {
    id: 12, category: "trig", en: "Relations Between Sides and Angles in a Right Triangle",
    items: [
      ["right triangle", "noun phrase", "A triangle containing a 90° angle in which side-angle trigonometric relations hold."],
      ["hypotenuse", "noun", "The side opposite the right angle, multiplied by sin or cos to find a leg."],
      ["opposite side", "noun phrase", "The leg opposite angle B, equal to $\\text{hypotenuse} \\times \\sin B$."],
      ["adjacent side", "noun phrase", "The leg adjacent to angle B, equal to $\\text{hypotenuse} \\times \\cos B$."],
      ["acute angle", "noun phrase", "Either of the two angles measuring less than 90° in a right triangle."],
      ["relation", "noun", "A trigonometric formula linking sides and angles of a right triangle."],
      ["sine", "noun", "Used in the relation b = a · sin B to compute an opposite leg from the hypotenuse."],
      ["cosine", "noun", "Used in the relation c = a · cos B to compute an adjacent leg from the hypotenuse."],
      ["tangent", "noun", "Used in the relation b = c · tan B relating the two legs of a right triangle."],
      ["cotangent", "noun", "Used in the relation c = b · cot B relating the two legs of a right triangle."],
      ["solve a right triangle", "verb phrase", "Finding all unknown sides and angles of a right triangle from two given elements."],
      ["clinometer", "noun", "A surveying instrument used to measure angles of elevation or inclination."],
      ["angle of elevation", "noun phrase", "The upward angle between the horizontal ground and the line of sight to a high object."],
      ["shadow", "noun", "The dark projection cast on the ground by a tower or pole in sunlight."],
      ["line of sight", "noun phrase", "The straight visual line from an observer's eye to the top of a distant object."],
    ],
  },
  {
    id: 13, category: "circles", en: "Introduction to Circles",
    items: [
      ["circle", "noun", "The set of all points in a plane at a fixed distance R from a center O, denoted (O; R)."],
      ["center", "noun", "The fixed middle point O equidistant from every point on the circle."],
      ["radius", "noun", "The constant distance R from the center to any point on the circle."],
      ["diameter", "noun", "A line segment passing through the center with endpoints on the circle, equal to 2R."],
      ["circular region", "noun phrase", "The flat shape consisting of all points lying on and inside a circle."],
      ["interior point", "noun phrase", "A point C lying inside a circle because its distance OC is less than R."],
      ["exterior point", "noun phrase", "A point B lying outside a circle because its distance OB is greater than R."],
      ["point on the circle", "noun phrase", "A point A lying directly on the boundary such that OA = R."],
      ["center of symmetry", "noun phrase", "The unique point O about which a circle is centrally symmetric."],
      ["axis of symmetry", "noun phrase", "Any line passing through the center of a circle, dividing it into two mirror halves."],
      ["central symmetry", "noun phrase", "Symmetry with respect to the center point O of the circle."],
      ["reflectional symmetry", "noun phrase", "Mirror symmetry of a circle across any diameter line."],
      ["perpendicular bisector", "noun phrase", "A line perpendicular to a chord at its midpoint, always passing through the center."],
      ["midpoint", "noun", "The exact center point dividing a diameter AB into two equal radii OA and OB."],
      ["circumference", "noun", "The total boundary perimeter length of a circle."],
    ],
  },
  {
    id: 14, category: "circles", en: "Arcs and Chords of a Circle",
    items: [
      ["arc", "noun", "One of the two curved parts into which two points A and B divide a circle."],
      ["chord", "noun", "A line segment connecting any two distinct points on a circle."],
      ["diameter", "noun", "A chord passing through the center of a circle; it is always the longest chord."],
      ["semicircle", "noun", "Half of a circle formed when a diameter divides the circle into two equal arcs."],
      ["central angle", "noun phrase", "An angle whose vertex is the center O of a circle."],
      ["intercepted arc", "noun phrase", "The arc lying inside the interior of a central or inscribed angle."],
      ["minor arc", "noun phrase", "The smaller arc lying inside a central angle measuring less than 180°."],
      ["major arc", "noun phrase", "The larger remaining arc of a circle lying outside a central angle."],
      ["arc measure", "noun phrase", "The degree measure of a minor arc, equal to the measure of its central angle."],
      ["endpoint", "noun", "Either of the two boundary points A and B of an arc or chord."],
      ["equal arcs", "noun phrase", "Two arcs on a circle having the exact same degree measure."],
      ["center", "noun", "The middle point O of the circle forming the vertex of central angles."],
      ["radius", "noun", "A segment from the center to an endpoint of a chord or arc."],
      ["distance", "noun", "The perpendicular length from the center of a circle to a chord."],
      ["perpendicular", "adjective", "Meeting at 90°; a diameter perpendicular to a chord bisects it."],
    ],
  },
  {
    id: 15, category: "circles", en: "Arc Length, Area of a Circular Sector and an Annulus",
    items: [
      ["arc length", "noun phrase", "The linear distance along a curved arc, calculated as l = (n/180) · πR."],
      ["circular arc", "noun phrase", "A curved portion of the boundary circumference of a circle."],
      ["circumference", "noun", "The full perimeter of a circle, calculated as C = 2πR or C = πd."],
      ["radius", "noun", "The distance R from the center of a circle or wheel to its outer edge."],
      ["diameter", "noun", "Twice the radius (d = 2R), such as a 650 mm bicycle wheel diameter."],
      ["circular sector", "noun phrase", "A pizza-slice region bounded by two radii and their intercepted arc."],
      ["annulus", "noun", "The ring-shaped region bounded by two concentric circles of radii R and r."],
      ["concentric circles", "noun phrase", "Two or more circles sharing the exact same center but having different radii."],
      ["area of a circle", "noun phrase", "The space enclosed inside a circle, calculated by S = πR^2."],
      ["area of a circular sector", "noun phrase", "The area of a sector with central angle n°, given by S = (n/360) · πR^2."],
      ["area of an annulus", "noun phrase", "The area of a ring between two concentric circles, given by S = π(R^2 - r^2)."],
      ["central angle", "noun phrase", "The angle n° at the center O defining the size of an arc or sector."],
      ["pi constant", "noun phrase", "The mathematical ratio π ≈ 3.14 used in circle circumference and area formulas."],
      ["rotation", "noun", "One complete 360° turn of a wheel or pedal."],
      ["distance traveled", "noun phrase", "Total linear path covered by a rolling wheel, equal to circumference times rotations."],
    ],
  },
  {
    id: 16, category: "circles", en: "Relative Positions of a Line and a Circle",
    items: [
      ["relative position", "noun phrase", "How a line and a circle are situated relative to one another based on distance d and radius R."],
      ["intersect", "verb", "To cross at exactly two distinct common points when d < R."],
      ["touch", "verb", "To meet at exactly one common point when distance d equals radius R."],
      ["non-intersecting", "adjective", "Having zero common points because distance d is greater than radius R."],
      ["tangent line", "noun phrase", "A straight line having exactly one common point with a circle."],
      ["point of tangency", "noun phrase", "The single point H where a tangent line touches a circle."],
      ["distance", "noun", "The perpendicular length d from the circle's center O to the line."],
      ["radius", "noun", "The distance R from the center O to the point of tangency."],
      ["perpendicular", "adjective", "A tangent line is always perpendicular to the radius at the point of tangency."],
      ["recognition sign", "noun phrase", "A geometric criterion (such as d = R or perpendicularity at a circle point) proving tangency."],
      ["intersecting tangents", "noun phrase", "Two tangents drawn from an external point P having equal lengths PA = PB."],
      ["angle bisector", "noun phrase", "The ray PO bisecting the angle APB between two intersecting tangents."],
      ["perpendicular bisector", "noun phrase", "Line OP acting as the perpendicular bisector of chord AB connecting two tangency points."],
      ["center", "noun", "The point O from which distance d to a line is measured."],
      ["prove", "verb", "To establish mathematically that a line is tangent to a circle."],
    ],
  },
  {
    id: 17, category: "circles", en: "Relative Positions of Two Circles",
    items: [
      ["intersecting circles", "noun phrase", "Two circles sharing two common points when R - r < OO' < R + r."],
      ["tangent circles", "noun phrase", "Two circles sharing exactly one common point of tangency."],
      ["non-intersecting circles", "noun phrase", "Two circles having no common points at all."],
      ["point of intersection", "noun phrase", "One of the two crossing points A and B of intersecting circles."],
      ["point of tangency", "noun phrase", "The single shared point T of two tangent circles, collinear with their centers."],
      ["externally tangent", "adjective phrase", "Touching from outside such that center distance OO' = R + r."],
      ["internally tangent", "adjective phrase", "Touching from inside such that center distance OO' = R - r (for R > r)."],
      ["external to each other", "phrase", "Lying completely outside one another with no common points (OO' > R + r)."],
      ["one containing the other", "phrase", "One circle lying completely inside the larger circle with no common points (OO' < R - r)."],
      ["concentric circles", "noun phrase", "Circles sharing the exact same center so that OO' = 0."],
      ["center distance", "noun phrase", "The length OO' between the centers of two circles."],
      ["collinear", "adjective", "Lying on the same straight line, such as centers O, O' and tangency point T."],
      ["common tangent", "noun phrase", "A line that is tangent to both circles simultaneously."],
      ["line of centers", "noun phrase", "The line OO' acting as the axis of symmetry of two circles."],
      ["common chord", "noun phrase", "The segment AB connecting the two intersection points of intersecting circles."],
    ],
  },
  {
    id: 18, category: "quadratics", en: "The Function y = ax^2 (a ≠ 0) and Its Graph",
    items: [
      ["quadratic function", "noun phrase", "A second-degree function of the form y = ax^2 (a ≠ 0), such as circle area S = πr^2."],
      ["coefficient", "noun", "The non-zero constant a multiplying x^2 in y = ax^2."],
      ["variable", "noun", "The independent input x or dependent output y of a function."],
      ["table of values", "noun phrase", "A table pairing selected x-values with computed y-values before plotting."],
      ["graph", "noun", "The smooth curve plotted on a coordinate plane representing y = ax^2."],
      ["coordinate plane", "noun phrase", "The 2D plane with x-axis and y-axis where parabolas are drawn."],
      ["origin", "noun", "The point O(0; 0) which is always the vertex of y = ax^2."],
      ["curve", "noun", "A smooth, non-straight line forming the graph of a quadratic function."],
      ["parabola", "noun", "The U-shaped symmetric curve representing the graph of y = ax^2 (a ≠ 0)."],
      ["vertex", "noun", "The turning point of a parabola, located at the origin O(0; 0) for y = ax^2."],
      ["axis of symmetry", "noun phrase", "The vertical y-axis dividing the parabola y = ax^2 into two mirror halves."],
      ["symmetric", "adjective", "Having matching points A(x; y) and A'(-x; y) mirrored across the y-axis."],
      ["x-axis", "noun phrase", "The horizontal axis on the coordinate plane."],
      ["y-axis", "noun phrase", "The vertical axis serving as the symmetry axis of y = ax^2."],
      ["highest point", "noun phrase", "The vertex O(0; 0) when a < 0 and the parabola opens downward."],
      ["lowest point", "noun phrase", "The vertex O(0; 0) when a > 0 and the parabola opens upward."],
      ["open upward", "verb phrase", "The U-shape orientation of a parabola when coefficient a > 0."],
      ["open downward", "verb phrase", "The inverted U-shape orientation of a parabola when coefficient a < 0."],
      ["coordinates", "noun", "An ordered pair (x; y) locating a point on the parabola or line intersection."],
      ["independent variable", "noun phrase", "The input variable x in the function y = ax^2."],
    ],
  },
  {
    id: 19, category: "quadratics", en: "Quadratic Equations in One Variable",
    items: [
      ["quadratic equation in one variable", "noun phrase", "A second-degree equation of the form ax^2 + bx + c = 0 with a ≠ 0."],
      ["coefficient", "noun", "The numerical factors a and b in ax^2 + bx + c = 0."],
      ["discriminant", "noun", "The expression Δ = b^2 - 4ac used to determine the number of real roots."],
      ["quadratic formula", "noun phrase", "The formula x = (-b ± √Δ) / (2a) for solving any quadratic equation."],
      ["distinct real solutions", "noun phrase", "Two different real roots x1 and x2 obtained when Δ > 0."],
      ["repeated root", "noun phrase", "The single double root x1 = x2 = -b / (2a) obtained when Δ = 0."],
      ["no real solution", "phrase", "The outcome when Δ < 0 because no real square root exists for a negative discriminant."],
      ["constant term", "noun phrase", "The standalone number c in ax^2 + bx + c = 0, such as -7 in -5x^2 + 2x - 7 = 0."],
      ["quadratic term", "noun phrase", "The second-degree term ax^2 which must always have a ≠ 0."],
      ["linear term", "noun phrase", "The first-degree term bx in a quadratic equation."],
      ["complete the square", "verb phrase", "Rewriting x^2 + bx into a perfect square binomial such as (x - 2)^2 = 5."],
      ["factor", "noun", "A linear expression used when solving quadratic equations by factoring."],
      ["incomplete quadratic equation", "noun phrase", "A quadratic equation missing its linear term (b = 0) or constant term (c = 0)."],
      ["solve", "verb", "To find all real roots of a quadratic equation using factoring, formula, or squaring."],
      ["approximate solution", "noun phrase", "A rounded decimal root computed using a calculator, such as x ≈ 2.65."],
    ],
  },
  {
    id: 20, category: "quadratics", en: "Viète's Theorem and Applications",
    items: [
      ["Viète's theorem", "noun phrase", "The theorem relating the sum x1 + x2 = -b/a and product x1·x2 = c/a of quadratic roots."],
      ["quadratic equation", "noun phrase", "A second-degree equation ax^2 + bx + c = 0 (a ≠ 0)."],
      ["coefficient", "noun", "The constants a, b, and c used in Viète's sum and product formulas."],
      ["root", "noun", "A solution x1 or x2 of a quadratic equation."],
      ["sum of roots", "noun phrase", "The value x1 + x2 = -b/a for a quadratic equation with real roots."],
      ["product of roots", "noun phrase", "The value x1 · x2 = c/a for a quadratic equation with real roots."],
      ["discriminant", "noun", "Δ = b^2 - 4ac, checked first to verify Δ ≥ 0 before applying Viète's theorem."],
      ["distinct roots", "noun phrase", "Two unequal real roots occurring when Δ > 0."],
      ["repeated root", "noun phrase", "Two equal real roots occurring when Δ = 0."],
      ["no solution", "noun phrase", "The case Δ < 0 where no real roots exist."],
      ["mental calculation", "noun phrase", "Quickly finding roots by checking if a + b + c = 0 (root 1) or a - b + c = 0 (root -1)."],
      ["sum", "noun", "The total S of two unknown numbers used to form x^2 - Sx + P = 0."],
      ["product", "noun", "The product P of two unknown numbers used to form x^2 - Sx + P = 0."],
      ["factorization", "noun", "Rewriting ax^2 + bx + c as a(x - x1)(x - x2) once roots are known."],
      ["dimension", "noun", "Length or width of a rectangle found from perimeter sum S and area product P."],
    ],
  },
  {
    id: 21, category: "quadratics", en: "Solving Word Problems by Setting Up a Quadratic Equation",
    items: [
      ["word problem", "noun phrase", "A practical scenario involving motion, geometry, or finance modeled with equations."],
      ["set up an equation", "verb phrase", "Formulating an algebraic equation in terms of x from problem conditions."],
      ["quadratic equation", "noun phrase", "A second-degree equation arising from a word problem, such as x^2 + 30x - 1800 = 0."],
      ["variable", "noun", "The unknown letter x representing boat speed or interest rate."],
      ["condition", "noun", "A domain requirement on x, such as x > 3 for boat speed against a 3 km/h current."],
      ["express", "verb", "To represent travel time or interest growth algebraically in terms of x."],
      ["compound interest", "noun phrase", "Interest calculated on both the initial principal and accumulated prior interest."],
      ["interest rate", "noun phrase", "The annual rate of return on a bank deposit."],
      ["principal", "noun", "The initial sum of money deposited or invested, such as 100 million VND."],
      ["actual speed", "noun phrase", "The speed of a boat in still water without river current."],
      ["downstream", "adverb", "Traveling in the same direction as the river current, with speed x + c."],
      ["upstream", "adverb", "Traveling against the river current, with speed x - c."],
      ["current speed", "noun phrase", "The flow velocity of a river's water, such as 3 km/h."],
      ["satisfy", "verb", "To meet all initial conditions of the problem, such as x = 15 > 3."],
      ["reject", "verb", "To discard a root like x = -3/5 that violates physical or mathematical conditions."],
    ],
  },
  {
    id: 22, category: "stats", en: "Frequency Tables and Frequency Diagrams",
    items: [
      ["statistics", "noun", "The mathematical science of collecting, organizing, analyzing, and presenting data."],
      ["data", "noun", "Collected raw observations or measurements, such as student shoe sizes."],
      ["sample", "noun", "A subset of observations collected from a larger population."],
      ["sample size", "noun phrase", "The total number of recorded observations in a sample, denoted by n."],
      ["frequency", "noun", "The number of times a specific value occurs in a dataset."],
      ["frequency table", "noun phrase", "A table listing each distinct data value alongside its frequency count."],
      ["value", "noun", "A distinct numerical or categorical observation in a survey."],
      ["frequency diagram", "noun phrase", "A visual chart such as a bar chart or line graph displaying frequencies."],
      ["horizontal axis", "noun phrase", "The bottom axis displaying distinct data values."],
      ["vertical axis", "noun phrase", "The upright axis calibrated to display frequency counts."],
      ["bar chart", "noun phrase", "A diagram using rectangular columns whose heights represent frequencies."],
      ["line graph", "noun phrase", "A diagram connecting plotted value-frequency points with line segments."],
      ["frequency polygon", "noun phrase", "A line graph showing the overall shape of a frequency distribution."],
      ["pictogram", "noun", "A chart using repeated icons or symbols to represent frequencies."],
      ["represent", "verb", "To display a dataset visually in a table or chart."],
    ],
  },
  {
    id: 23, category: "stats", en: "Relative Frequency Tables and Relative Frequency Diagrams",
    items: [
      ["relative frequency", "noun phrase", "The ratio f = m/n of a value's frequency m to the total sample size n."],
      ["relative frequency table", "noun phrase", "A table showing the proportion or percentage of times each value occurs."],
      ["percentage", "noun", "Relative frequency expressed out of 100%, such as 0.5 = 50%."],
      ["pie chart", "noun phrase", "A circular chart divided into sectors proportional to relative frequencies."],
      ["circular sector", "noun phrase", "A slice of a pie chart whose central angle equals $\\text{relative frequency} \\times 360^\\circ$."],
      ["central angle", "noun phrase", "The angle at the center of a pie chart sector, such as 180° for 50%."],
      ["arc measure", "noun phrase", "The degree measure of a sector's arc, equal to its central angle."],
      ["sum of relative frequencies", "noun phrase", "The total of all relative frequencies in a sample, which always equals 100% (or 1)."],
      ["horizontal axis", "noun phrase", "The reference axis listing data categories on a relative frequency chart."],
      ["vertical axis", "noun phrase", "The reference axis calibrated from 0% to 100% on a relative frequency chart."],
      ["relative frequency bar chart", "noun phrase", "A column graph whose bar heights show relative frequency percentages."],
      ["relative frequency line graph", "noun phrase", "A segmented line graph displaying relative frequency trends."],
      ["estimate", "verb", "To approximate the probability of a future event using empirical relative frequency."],
      ["probability", "noun", "The likelihood of an event estimated from repeated experimental trials."],
      ["sample size", "noun phrase", "The total number of trials or observations n in the denominator m/n."],
    ],
  },
  {
    id: 24, category: "stats", en: "Grouped Frequency Tables and Diagrams",
    items: [
      ["grouped data", "noun phrase", "Continuous measurements organized into intervals so large datasets are easy to analyze."],
      ["grouped frequency table", "noun phrase", "A table displaying class intervals alongside the count of values in each group."],
      ["grouped relative frequency table", "noun phrase", "A table displaying class intervals alongside their percentage shares."],
      ["class interval", "noun phrase", "A half-open numerical group [a; b) containing values x such that a ≤ x < b."],
      ["left endpoint", "noun phrase", "The lower limit a of interval [a; b), which is included in the group."],
      ["right endpoint", "noun phrase", "The upper limit b of interval [a; b), which is excluded and belongs to the next group."],
      ["representative value", "noun phrase", "The midpoint (a + b)/2 used to represent all data inside interval [a; b)."],
      ["histogram", "noun", "A bar diagram with adjacent touching columns representing continuous class intervals."],
      ["frequency polygon", "noun phrase", "A broken-line graph formed by connecting the top midpoints of histogram bars."],
      ["relative frequency", "noun phrase", "Group frequency divided by total sample size, expressed as a percentage."],
      ["frequency", "noun", "The number of observations falling inside a specific class interval."],
      ["sample size", "noun phrase", "The sum of frequencies across all class intervals."],
      ["midpoint", "noun", "The exact middle value (a + b)/2 between left and right interval endpoints."],
      ["continuous data", "noun phrase", "Measured quantities such as height, weight, and time that can take any value in a range."],
      ["class width", "noun phrase", "The length b - a of a class interval [a; b)."],
    ],
  },
  {
    id: 25, category: "stats", en: "Random Experiments and Sample Spaces",
    items: [
      ["random experiment", "noun phrase", "An action like tossing a coin or rolling a die whose exact result cannot be predicted beforehand."],
      ["sample space", "noun phrase", "The set Ω of all possible outcomes of a random experiment."],
      ["outcome", "noun", "A single possible result of a random trial, such as Heads or Tails."],
      ["coin", "noun", "A two-sided disc tossed in random experiments."],
      ["die", "noun", "A six-sided cube with faces numbered 1 to 6 rolled in experiments."],
      ["heads", "noun", "One of the two faces of a coin, often denoted H."],
      ["tails", "noun", "The opposite face of a coin, often denoted T."],
      ["toss", "verb", "To flip a coin into the air during a random experiment."],
      ["roll", "verb", "To throw a die to observe which numbered face lands on top."],
      ["element", "noun", "Each individual outcome or pair belonging to the sample space Ω."],
      ["spin", "verb", "To rotate a circular spinner board to observe where the pointer stops."],
      ["pointer", "noun", "The arrow indicating a numbered sector on a spinning wheel."],
      ["set", "noun", "A mathematical collection containing all possible outcomes of a trial."],
      ["list", "verb", "To write out every element of the sample space systematically in braces or a table."],
      ["genotype", "noun", "A random genetic combination formed in biological inheritance experiments."],
    ],
  },
  {
    id: 26, category: "stats", en: "Probability of an Event Related to a Trial",
    items: [
      ["random trial", "noun phrase", "An experiment whose outcome cannot be predicted with certainty."],
      ["sample space", "noun phrase", "The complete set Ω of all equally likely outcomes of a trial."],
      ["event", "noun", "A subset E of the sample space whose occurrence depends on the trial outcome."],
      ["favorable outcome", "noun phrase", "Any outcome in the sample space that makes event E occur."],
      ["equally likely", "adjective phrase", "Having the exact same chance of occurring, such as outcomes on a fair coin or die."],
      ["probability", "noun", "Calculated by the classical formula P(E) = n(E) / n(Ω)."],
      ["ratio", "noun", "The quotient n(E) / n(Ω) comparing favorable outcomes to total outcomes."],
      ["element", "noun", "An individual outcome inside set E or sample space Ω."],
      ["set", "noun", "A collection of outcomes defining an event or sample space."],
      ["describe", "verb", "To list all favorable outcomes that satisfy a given event condition."],
      ["experiment", "noun", "A structured random activity performed to observe probabilities."],
      ["determine", "verb", "To calculate the exact probability of a specified event."],
      ["impossible event", "noun phrase", "An event with zero favorable outcomes and probability P(E) = 0."],
      ["sure event", "noun phrase", "An event guaranteed to happen with probability P(E) = 1."],
      ["denote", "verb", "To represent the sample space with the Greek symbol Ω."],
    ],
  },
  {
    id: 27, category: "circles", en: "Inscribed Angles",
    items: [
      ["inscribed angle", "noun phrase", "An angle whose vertex lies on a circle and whose two sides contain chords of the circle."],
      ["intercepted arc", "noun phrase", "The arc lying inside the interior of an inscribed angle."],
      ["vertex", "noun", "The corner point of an inscribed angle lying directly on the circle's circumference."],
      ["chord", "noun", "A segment joining two points on a circle that forms a side of an inscribed angle."],
      ["central angle", "noun phrase", "An angle at the center O measuring twice any inscribed angle intercepting the same arc."],
      ["measure of an arc", "noun phrase", "Twice the degree measure of an inscribed angle that intercepts it."],
      ["semicircle", "noun", "A 180° arc; any inscribed angle intercepting a semicircle is a 90° right angle."],
      ["right angle", "noun phrase", "The 90° angle formed whenever an inscribed angle subtends a diameter."],
      ["subtend", "verb", "To intercept or stand opposite an arc of a circle."],
      ["congruent arcs", "noun phrase", "Equal arcs intercepted by equal inscribed angles."],
      ["intersect", "verb", "To cross inside or on a circle, such as two chords meeting at point X."],
      ["collinear", "adjective", "Lying on the same straight line, as in Case 1 of the inscribed angle proof."],
      ["theorem", "noun", "The rule stating that an inscribed angle measures half of its intercepted arc."],
      ["prove", "verb", "To verify the inscribed angle theorem across three cases of center location."],
      ["inscribed triangle", "noun phrase", "A triangle whose three vertices all lie on the same circle."],
    ],
  },
  {
    id: 28, category: "circles", en: "Circumscribed and Inscribed Circles of a Triangle",
    items: [
      ["circumscribed circle", "noun phrase", "The circle passing through all three vertices of a triangle."],
      ["inscribed circle", "noun phrase", "The circle lying inside a triangle and tangent to all three of its sides."],
      ["circumcenter", "noun", "The center O of the circumscribed circle, found where the three perpendicular bisectors meet."],
      ["incenter", "noun", "The center I of the inscribed circle, found where the three angle bisectors meet."],
      ["perpendicular bisector", "noun phrase", "A line perpendicular to a triangle side at its midpoint."],
      ["angle bisector", "noun phrase", "A ray dividing an interior triangle angle into two equal halves."],
      ["equilateral triangle", "noun phrase", "A triangle where circumcenter, incenter, centroid, and orthocenter all coincide."],
      ["right-angled triangle", "noun phrase", "A triangle whose circumcenter is the exact midpoint of its hypotenuse."],
      ["hypotenuse", "noun", "The longest side of a right triangle, serving as the diameter of its circumcircle."],
      ["midpoint", "noun", "The center of the circumscribed circle of a right triangle, located halfway along the hypotenuse."],
      ["centroid", "noun", "The intersection G of the three medians of a triangle."],
      ["orthocenter", "noun", "The intersection H of the three altitudes of a triangle."],
      ["tangent", "adjective", "Touching each of the three sides of a triangle at exactly one point."],
      ["equidistant", "adjective", "At equal distance from all three vertices (circumcenter) or all three sides (incenter)."],
      ["escribed circle", "noun phrase", "A circle outside a triangle tangent to one side and the extensions of the other two."],
    ],
  },
  {
    id: 29, category: "circles", en: "Inscribed Quadrilaterals",
    items: [
      ["inscribed quadrilateral", "noun phrase", "A four-sided polygon whose four vertices all lie on a single circle."],
      ["circumscribed circle", "noun phrase", "The circle passing through all four corners of a cyclic quadrilateral."],
      ["convex quadrilateral", "noun phrase", "A four-sided polygon with all interior angles less than 180°."],
      ["opposite angles", "noun phrase", "Two non-adjacent angles of an inscribed quadrilateral whose measures sum to 180°."],
      ["supplementary", "adjective", "Having measures that add up to 180°, a key property of opposite cyclic angles."],
      ["vertex", "noun", "One of the four corner points of a quadrilateral lying on the circle."],
      ["diagonal", "noun", "A segment joining two opposite vertices of a quadrilateral."],
      ["concurrent", "adjective", "Intersecting at one common point, such as the perpendicular bisectors of cyclic sides."],
      ["perpendicular bisector", "noun phrase", "The line perpendicular to a quadrilateral side at its midpoint."],
      ["isosceles trapezoid", "noun phrase", "A trapezoid with equal base angles that can always be inscribed in a circle."],
      ["parallelogram", "noun", "A quadrilateral with parallel opposite sides; if inscribed in a circle, it must be a rectangle."],
      ["rectangle", "noun", "A four-right-angle quadrilateral always cyclic around its diagonal intersection."],
      ["square", "noun", "A regular quadrilateral that is always inscribed in a circle."],
      ["intercepted arc", "noun phrase", "The two arcs intercepted by opposite cyclic angles, combining to 360°."],
      ["theorem", "noun", "The rule stating that opposite angles of an inscribed quadrilateral sum to 180°."],
    ],
  },
  {
    id: 30, category: "circles", en: "Regular Polygons and Rotation Transformations",
    items: [
      ["polygon", "noun", "A closed flat geometric shape bounded by straight line segments."],
      ["regular polygon", "noun phrase", "A convex polygon with all sides equal in length and all interior angles equal."],
      ["convex polygon", "noun phrase", "A polygon whose interior angles are all strictly less than 180°."],
      ["vertex", "noun", "A corner point where two sides of a polygon meet."],
      ["side", "noun", "One of the equal boundary segments of a regular polygon."],
      ["interior angle", "noun phrase", "An angle inside a regular n-gon, measuring (n - 2) × 180° / n."],
      ["regular pentagon", "noun phrase", "A 5-sided regular polygon with 72° central angles and 108° interior angles."],
      ["regular hexagon", "noun phrase", "A 6-sided regular polygon partitioned into six equilateral triangles."],
      ["regular octagon", "noun phrase", "An 8-sided regular polygon, familiar from standard STOP road signs."],
      ["circumscribed circle", "noun phrase", "The unique circle passing through all vertices of a regular polygon."],
      ["center of a regular polygon", "noun phrase", "The shared center of the circumscribed and inscribed circles of a regular polygon."],
      ["rotation", "noun", "A geometric transformation turning a figure by an angle α around a fixed center O."],
      ["clockwise rotation", "noun phrase", "A rotation turning in the same direction as the hands of a clock."],
      ["counterclockwise rotation", "noun phrase", "A rotation turning in the opposite direction to clock hands."],
      ["angle of rotation", "noun phrase", "The degree measure α determining how far a figure turns around center O."],
    ],
  },
  {
    id: 31, category: "solids", en: "Cylinder, Cone, and Sphere",
    items: [
      ["cylinder", "noun", "A revolution solid generated by rotating a rectangle one full turn around one fixed side."],
      ["cone", "noun", "A revolution solid generated by rotating a right triangle around one of its legs."],
      ["sphere", "noun", "A round 3D solid generated by rotating a semicircle around its bounding diameter."],
      ["spherical surface", "noun phrase", "The set of all points in space equidistant from a fixed center O."],
      ["radius of the base", "noun phrase", "The radius R of the circular base of a cylinder or cone."],
      ["generating line", "noun phrase", "A segment on the curved surface of a cylinder or cone connecting base and top/vertex."],
      ["lateral area", "noun phrase", "The curved side surface area: 2πRh for a cylinder and πRl for a cone."],
      ["total surface area", "noun phrase", "The sum of the lateral area and the circular base area(s)."],
      ["volume", "noun", "3D capacity: V = πR^2h for a cylinder, V = (1/3)πR^2h for a cone, and V = (4/3)πR^3 for a sphere."],
      ["net", "noun", "A flat 2D pattern consisting of a rectangle and two circles that folds into a cylinder."],
      ["revolution solid", "noun phrase", "A 3D geometric figure formed by revolving a 2D shape around an axis."],
      ["axis of rotation", "noun phrase", "The fixed line around which a 2D shape is rotated to sweep out a solid."],
      ["hemisphere", "noun", "Exactly half of a sphere bounded by a flat circular great circle."],
      ["great circle", "noun phrase", "The largest circle on a sphere, formed when a cutting plane passes through the center."],
      ["surface area", "noun phrase", "The outer area of a sphere, calculated by S = 4πR^2."],
    ],
  },
];

export const GRADE9_LESSONS: Grade9Lesson[] = RAW_GRADE9_LESSONS.map((l) => ({
  id: l.id,
  category: l.category,
  categoryLabel: CATEGORY_LABELS[l.category] || 'Grade 9 Math',
  en: l.en,
  vocab: l.items.map(([word, pos, def]) => ({ word, pos, def })),
}));

const ALL_GRADE9_VOCAB: Grade9VocabItem[] = GRADE9_LESSONS.flatMap((l) => l.vocab);

function getCleanLetterCount(word: string): number {
  return word.replace(/[^a-zA-Z0-9]/g, '').length;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Generates a fresh multiple-choice English math vocabulary QuestionVariant for a Grade 9 lesson (1–31),
 * using the 5-tier length & part-of-speech distractor matching algorithm from the HTML bank.
 */
export function buildGrade9LessonVariant(lessonId: number, fixedWord?: string): QuestionVariant | null {
  const lesson = GRADE9_LESSONS.find((l) => l.id === lessonId);
  if (!lesson || lesson.vocab.length === 0) return null;

  const currentTerm = fixedWord
    ? lesson.vocab.find((v) => v.word.toLowerCase() === fixedWord.toLowerCase()) || lesson.vocab[0]
    : lesson.vocab[Math.floor(Math.random() * lesson.vocab.length)];

  const targetLen = getCleanLetterCount(currentTerm.word);
  const targetPos = currentTerm.pos;
  const seenWords = new Set<string>([currentTerm.word.toLowerCase()]);
  const distractors: Grade9VocabItem[] = [];

  const pickFromPool = (pool: Grade9VocabItem[]) => {
    for (const item of shuffle(pool)) {
      if (distractors.length >= 3) break;
      const key = item.word.toLowerCase();
      if (!seenWords.has(key)) {
        seenWords.add(key);
        distractors.push(item);
      }
    }
  };

  // Tier 1: Same lesson, exact same letter count & part of speech
  pickFromPool(lesson.vocab.filter((v) => getCleanLetterCount(v.word) === targetLen && v.pos === targetPos));
  // Tier 2: Same lesson, exact same letter count
  pickFromPool(lesson.vocab.filter((v) => getCleanLetterCount(v.word) === targetLen));
  // Tier 3: Across all lessons, exact same letter count & part of speech
  pickFromPool(ALL_GRADE9_VOCAB.filter((v) => getCleanLetterCount(v.word) === targetLen && v.pos === targetPos));
  // Tier 4: Across all lessons, exact same letter count
  pickFromPool(ALL_GRADE9_VOCAB.filter((v) => getCleanLetterCount(v.word) === targetLen));
  // Tier 5: Closest letter count fallback
  if (distractors.length < 3) {
    const remaining = shuffle(ALL_GRADE9_VOCAB)
      .filter((v) => !seenWords.has(v.word.toLowerCase()))
      .sort(
        (a, b) =>
          Math.abs(getCleanLetterCount(a.word) - targetLen) -
          Math.abs(getCleanLetterCount(b.word) - targetLen)
      );
    for (const item of remaining) {
      if (distractors.length >= 3) break;
      seenWords.add(item.word.toLowerCase());
      distractors.push(item);
    }
  }

  const options: QuestionOption[] = [
    { optionId: 'A', latex: currentTerm.word },
    { optionId: 'B', latex: distractors[0]?.word || 'equation' },
    { optionId: 'C', latex: distractors[1]?.word || 'variable' },
    { optionId: 'D', latex: distractors[2]?.word || 'solution' },
  ];

  const isBoss = lessonId === GRADE9_LESSONS.length;
  const stageCode = `W4-S${String(lessonId).padStart(2, '0')}`;

  return {
    variantId: `${stageCode}::${currentTerm.word}`,
    questionLatex: currentTerm.def,
    storyContext: isBoss
      ? `BOSS TRIAL — Lesson ${lesson.id}: ${lesson.en}. Decode the sacred Grade 9 term to claim the Eternal Crown from the Grand Archsage!`
      : `Lesson ${lesson.id}: ${lesson.en} (${lesson.categoryLabel}). Identify the exact English math term matching this clue.`,
    options,
    correctOptionId: 'A',
    isVocabQuestion: true,
    vocabWord: currentTerm.word,
    vocabPos: currentTerm.pos,
    vocabDefinition: currentTerm.def,
    vocabLetterCount: targetLen,
  };
}
