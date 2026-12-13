/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { QuestionVariant, QuestionOption } from '../types/game';

export interface Grade6VocabItem {
  word: string;
  pos: string;
  def: string;
}

export interface Grade6Lesson {
  id: number;
  category: string;
  categoryLabel: string;
  en: string;
  vocab: Grade6VocabItem[];
}

const CATEGORY_LABELS: Record<string, string> = {
  natural: 'Sets & Natural Numbers',
  divisibility: 'Divisibility & Primes',
  integers: 'Integers',
  geometry2d: '2D Shapes & Area',
  symmetry: 'Symmetry',
  fractions: 'Fractions',
  decimals: 'Decimals & Ratios',
  geometry_basic: 'Points, Lines & Angles',
  statistics: 'Data & Charts',
  probability: 'Probability',
};

type RawLessonTuple = {
  id: number;
  category: string;
  en: string;
  items: [string, string, string][];
};

const RAW_GRADE6_LESSONS: RawLessonTuple[] = [
  {
    id: 1, category: 'natural', en: 'Sets',
    items: [
      ['set', 'noun', 'A collection of distinct mathematical objects; for example, the set of natural numbers less than 5 is A = {0, 1, 2, 3, 4}.'],
      ['element', 'noun', 'An individual object belonging to a set; for example, 9 is an element of the set M = {1, 4, 8, 9}.'],
      ['belongs to', 'verb phrase', 'The relation indicating an element is in a set, written using the symbol ∈ such as 4 ∈ M.'],
      ['does not belong to', 'verb phrase', 'The relation indicating an object is not in a set, written using the symbol ∉ such as 7 ∉ M.'],
      ['list', 'verb', 'To describe a set by writing out all of its elements inside curly brackets, such as B = {2, 4, 6, 8}.'],
      ['characteristic property', 'noun phrase', 'A defining rule describing all elements of a set, such as P = {n ∈ N | n < 6}.'],
      ['natural number', 'noun phrase', 'Any non-negative whole number in the set N = {0, 1, 2, 3, ...}.'],
      ['non-zero natural number', 'noun phrase', 'Any counting number strictly greater than zero in the set N* = {1, 2, 3, ...}.'],
      ['finite set', 'noun phrase', 'A set containing a limited, countable number of elements, such as the 8 planets in the Solar System.'],
      ['infinite set', 'noun phrase', 'A set with endlessly many elements, such as the set of all natural numbers N.'],
      ['intersection', 'noun', 'The set of elements common to both sets A and B, denoted by A ∩ B.'],
      ['curly brackets', 'noun phrase', 'The braces { } used to enclose the elements when writing a set.'],
    ],
  },
  {
    id: 2, category: 'natural', en: 'Writing Natural Numbers',
    items: [
      ['natural number', 'noun phrase', 'A number belonging to the set N = {0, 1, 2, 3, ...}.'],
      ['decimal system', 'noun phrase', 'The base-10 number system that writes numbers using ten basic digits from 0 to 9.'],
      ['digit', 'noun', 'Any single numerical symbol from 0 to 9; for example, 32,019 uses five distinct digits.'],
      ['place value', 'noun phrase', 'The value determined by a digit\'s position; in 32,019, the digit 2 has a place value of 2,000.'],
      ['class', 'noun', 'A group of three digits from right to left (Units, Thousands, Millions, Billions) in large numbers.'],
      ['expanded form', 'noun phrase', 'Writing a number as a sum of its place values, such as 236 = (2 × 100) + (3 × 10) + 6.'],
      ['Roman numeral', 'noun phrase', 'An ancient numeral system using letters such as I, V, X, where XXIV represents 24.'],
      ['Arabic digit', 'noun phrase', 'The standard modern digits 0, 1, 2, 3, 4, 5, 6, 7, 8, 9 originally created in India.'],
      ['binary system', 'noun phrase', 'A base-2 number system using only 0 and 1, where 1001 represents the decimal number 9.'],
      ['matchstick', 'noun', 'A small stick used in puzzles to build Roman numerals, such as forming VII with five sticks.'],
      ['value', 'noun', 'The numerical worth of a digit in a number, such as 4,000 for the digit 4 in 34,604.'],
      ['represent', 'verb', 'To express or symbolize a number using letters or symbols, such as ab for a two-digit number.'],
    ],
  },
  {
    id: 3, category: 'natural', en: 'Order in the Set of Natural Numbers',
    items: [
      ['order', 'noun', 'The arrangement of natural numbers from smaller to larger in the set N.'],
      ['number line', 'noun phrase', 'A horizontal ray on which every natural number is represented as a point.'],
      ['origin', 'noun', 'The starting point O representing the number 0 on a number line.'],
      ['represent', 'verb', 'To mark a point on the number line corresponding to a natural number.'],
      ['consecutive natural numbers', 'noun phrase', 'Two natural numbers that follow each other immediately without gaps, such as n and n + 1.'],
      ['predecessor', 'noun', 'The natural number directly before a given non-zero number; 8 is the predecessor of 9.'],
      ['successor', 'noun', 'The natural number directly after a given number; 9 is the successor of 8.'],
      ['compare', 'verb', 'To determine which of two natural numbers is smaller or larger.'],
      ['transitive property', 'noun phrase', 'The order property stating that if a < b and b < c, then a < c.'],
      ['less than or equal to', 'phrase', 'The inequality relation ≤ meaning a number is smaller than or equal to another, such as x ≤ 4.'],
      ['greater than or equal to', 'phrase', 'The inequality relation ≥ meaning a number is larger than or equal to another, such as x ≥ 5.'],
      ['arrange', 'verb', 'To place numbers in a specific order, such as from least to greatest.'],
    ],
  },
  {
    id: 4, category: 'natural', en: 'Addition and Subtraction of Natural Numbers',
    items: [
      ['addition', 'noun', 'The arithmetic operation combining two natural numbers a and b to get a + b.'],
      ['subtraction', 'noun', 'The arithmetic operation a - b, defined in natural numbers when a ≥ b.'],
      ['addend', 'noun', 'Each of the numbers being added together in an addition, such as 3 and 4 in 3 + 4 = 7.'],
      ['sum', 'noun', 'The result obtained by adding numbers together; the sum of 28 and 34 is 62.'],
      ['minuend', 'noun', 'The starting number from which another number is subtracted, such as 7 in 7 - 4 = 3.'],
      ['subtrahend', 'noun', 'The number being subtracted from the minuend, such as 4 in 7 - 4 = 3.'],
      ['difference', 'noun', 'The result of subtracting one number from another, such as 865,279 - 45,027 = 820,252.'],
      ['commutative property', 'noun phrase', 'The addition property stating that changing the order of addends gives the same sum: a + b = b + a.'],
      ['associative property', 'noun phrase', 'The addition property allowing flexible grouping of addends: (a + b) + c = a + (b + c).'],
      ['number line', 'noun phrase', 'A horizontal ray used to visually illustrate addition steps such as 3 + 4 = 7.'],
      ['evaluate', 'verb', 'To compute the numerical value of an expression such as 117 + 68 + 23 = 208.'],
      ['parentheses', 'noun', 'Round grouping symbols () whose inner calculations are performed first.'],
    ],
  },
  {
    id: 5, category: 'natural', en: 'Multiplication and Division of Natural Numbers',
    items: [
      ['multiplication', 'noun', 'The arithmetic operation of multiplying two natural numbers a and b, written as a × b or a · b.'],
      ['factor', 'noun', 'Each number multiplied in a product, such as 738 and 48 in 738 × 48 = 35,424.'],
      ['product', 'noun', 'The result of multiplying factors together; the product of 24 and 25 is 600.'],
      ['commutative property', 'noun phrase', 'The multiplication rule stating that a · b = b · a.'],
      ['associative property', 'noun phrase', 'The multiplication rule allowing flexible grouping: (a · b) · c = a · (b · c).'],
      ['distributive property', 'noun phrase', 'The property linking multiplication and addition: a(b + c) = ab + ac.'],
      ['exact division', 'noun phrase', 'Division where the remainder is zero, written as a : b = q.'],
      ['division with remainder', 'noun phrase', 'Division leaving a non-zero remainder smaller than the divisor, such as 5,580 : 157 = 35 remainder 85.'],
      ['dividend', 'noun', 'The number being divided in a division, such as 4,847 in 4,847 : 131 = 37.'],
      ['divisor', 'noun', 'The non-zero number by which the dividend is divided in a : b.'],
      ['quotient', 'noun', 'The main result of dividing one number by another, such as 37 in 4,847 : 131 = 37.'],
      ['remainder', 'noun', 'The leftover amount in division with remainder, which is always strictly less than the divisor.'],
    ],
  },
  {
    id: 6, category: 'natural', en: 'Powers with Natural Exponents',
    items: [
      ['power', 'noun', 'An expression like 2^3 representing repeated multiplication of a base.'],
      ['base', 'noun', 'The number being repeatedly multiplied in a power, such as 3 in 3^5.'],
      ['exponent', 'noun', 'The raised number indicating how many factors are multiplied, such as 5 in 3^5.'],
      ['exponentiation', 'noun', 'The operation of repeated multiplication written in shorthand as a^n.'],
      ['squared', 'adjective', 'Raised to the second power; 5^2 is read as "five squared" and equals 25.'],
      ['cubed', 'adjective', 'Raised to the third power; 2^3 is read as "two cubed" and equals 8.'],
      ['perfect square', 'noun phrase', 'The square of a natural number, such as 1, 4, 9, 16, and 25.'],
      ['multiply powers', 'verb phrase', 'Keeping the common base and adding exponents: a^m · a^n = a^(m+n).'],
      ['divide powers', 'verb phrase', 'Keeping the common non-zero base and subtracting exponents: a^m : a^n = a^(m-n).'],
      ['power of ten', 'noun phrase', 'A power with base 10, such as 10^3 = 1,000 or 10^4 = 10,000.'],
      ['value of a power', 'noun phrase', 'The computed numerical result of a power, such as 32 for 2^5.'],
      ['convention', 'noun', 'The agreed mathematical rule that a^1 = a and a^0 = 1 for any non-zero number a.'],
    ],
  },
  {
    id: 7, category: 'natural', en: 'Order of Operations',
    items: [
      ['expression', 'noun', 'A mathematical combination of numbers, variables, and operation signs such as 5 + 3 × 2.'],
      ['value of an expression', 'noun phrase', 'The single number obtained after evaluating all operations in an expression.'],
      ['order of operations', 'noun phrase', 'The standard rules specifying which operations are calculated first in an expression.'],
      ['parentheses', 'noun', 'Round grouping symbols () calculated first among all brackets.'],
      ['brackets', 'noun', 'Square grouping symbols [] calculated after resolving inner parentheses.'],
      ['braces', 'noun', 'Curly grouping symbols {} calculated last among nested brackets.'],
      ['operation', 'noun', 'A mathematical calculation such as addition, subtraction, multiplication, or division.'],
      ['perform', 'verb', 'To carry out a calculation step according to the order rules.'],
      ['evaluate', 'verb', 'To compute the final value of an expression step by step.'],
      ['variable', 'noun', 'A letter such as a or b representing a number inside an expression.'],
      ['rule', 'noun', 'A shared mathematical principle ensuring everyone gets the same value for an expression.'],
      ['left to right', 'adverb phrase', 'The direction used when performing operations of equal priority such as 100 : 5 · 2.'],
    ],
  },
  {
    id: 8, category: 'divisibility', en: 'Divisibility Relation and Properties',
    items: [
      ['divisibility', 'noun', 'The relation determining whether one natural number divides evenly into another.'],
      ['divisible', 'adjective', 'Able to be divided evenly with zero remainder, such as 15 being divisible by 3.'],
      ['not divisible', 'adjective phrase', 'Leaving a non-zero remainder when divided, such as 16 not being divisible by 3.'],
      ['divisor', 'noun', 'A number b that divides evenly into a, making b a divisor of a.'],
      ['multiple', 'noun', 'A number a that is divisible by b; for example, 15 is a multiple of 3.'],
      ['set of divisors', 'noun phrase', 'The collection of all natural divisors of a number, such as D(15) = {1, 3, 5, 15}.'],
      ['set of multiples', 'noun phrase', 'The collection of all multiples of a number, such as M(6) = {0, 6, 12, 18, 24, ...}.'],
      ['non-zero', 'adjective', 'Different from 0, required for any divisor b when finding multiples.'],
      ['sum', 'noun', 'The total (a + b) whose divisibility can be checked term by term.'],
      ['difference', 'noun', 'The result (a - b) whose divisibility follows from the divisibility of each term.'],
      ['remainder', 'noun', 'The leftover number when one integer does not divide evenly into another, such as 1 in 16 : 3.'],
      ['property', 'noun', 'A divisibility rule for sums, differences, or products used to simplify checks.'],
    ],
  },
  {
    id: 9, category: 'divisibility', en: 'Divisibility Rules',
    items: [
      ['divisibility rule', 'noun phrase', 'A quick test using digits to check divisibility by 2, 3, 5, or 9 without long division.'],
      ['last digit', 'noun phrase', 'The units digit at the far right of a number, checked for divisibility by 2 or 5.'],
      ['even number', 'noun phrase', 'A natural number ending in 0, 2, 4, 6, or 8, always divisible by 2.'],
      ['odd number', 'noun phrase', 'A natural number ending in 1, 3, 5, 7, or 9, never divisible by 2.'],
      ['divisible', 'adjective', 'Dividing evenly with zero remainder; 180 is divisible by 9 because 1 + 8 + 0 = 9.'],
      ['not divisible', 'adjective phrase', 'Not dividing evenly; 1,954 is not divisible by 5 because its last digit is 4.'],
      ['sum of digits', 'noun phrase', 'The total obtained by adding all digits of a number, used to test divisibility by 3 and 9.'],
      ['remainder', 'noun', 'The leftover amount from division; equal to 0 when a number is divisible.'],
      ['replace', 'verb', 'To substitute a specific digit for a placeholder symbol like * in 12*.'],
      ['asterisk', 'noun', 'The star symbol * representing a missing digit in exercises like 345*.'],
      ['divisibility', 'noun', 'The property of being evenly divisible by a given number.'],
      ['digit', 'noun', 'A single numerical symbol from the set {0, 1, 2, 3, 4, 5, 6, 7, 8, 9}.'],
    ],
  },
  {
    id: 10, category: 'divisibility', en: 'Prime Numbers',
    items: [
      ['prime number', 'noun phrase', 'A natural number greater than 1 that has only two divisors: 1 and itself, such as 17.'],
      ['composite number', 'noun phrase', 'A natural number greater than 1 that has more than two divisors, such as 10 or 1,975.'],
      ['prime factor', 'noun phrase', 'A prime number appearing in the factorization of a composite number, such as 2 and 3 in 24.'],
      ['prime divisor', 'noun phrase', 'A divisor that is also a prime number; the prime divisors of 30 are 2, 3, and 5.'],
      ['prime factorization', 'noun phrase', 'Writing a composite number greater than 1 as a product of prime factors, such as 140 = 2^2 · 5 · 7.'],
      ['tree diagram', 'noun phrase', 'A branching diagram used to split a composite number step by step into prime factors.'],
      ['column diagram', 'noun phrase', 'A vertical division table used to factorize composite numbers cleanly.'],
      ['Sieve of Eratosthenes', 'noun phrase', 'An ancient grid algorithm that filters out multiples of primes to find all prime numbers.'],
      ['twin primes', 'noun phrase', 'Two prime numbers that differ by exactly 2, such as 17 and 19.'],
      ['smallest prime divisor', 'noun phrase', 'The least prime number dividing a given number; equal to 2 for every even natural number.'],
      ['factorized form', 'noun phrase', 'Standard prime factorization written with prime bases in ascending order and exponents.'],
      ['algorithm', 'noun', 'A step-by-step mathematical procedure, such as Eratosthenes\' method for listing primes.'],
    ],
  },
  {
    id: 11, category: 'divisibility', en: 'Common Divisors. Greatest Common Divisor',
    items: [
      ['common divisor', 'noun phrase', 'A natural number that is a divisor of two or more given numbers simultaneously.'],
      ['greatest common divisor', 'noun phrase', 'The largest number among all common divisors of two or more numbers, denoted GCD(a, b).'],
      ['set of common divisors', 'noun phrase', 'The collection of all shared divisors, such as CD(24, 28) = {1, 2, 4}.'],
      ['coprime numbers', 'noun phrase', 'Numbers whose greatest common divisor is 1, such as 8 and 15.'],
      ['simplest form', 'noun phrase', 'A fraction whose numerator and denominator are coprime, such as 3/5.'],
      ['simplify', 'verb', 'To reduce a fraction by dividing both numerator and denominator by their GCD.'],
      ['numerator', 'noun', 'The top number of a fraction, such as 3 in 3/5.'],
      ['denominator', 'noun', 'The bottom non-zero number of a fraction, such as 5 in 3/5.'],
      ['common prime factor', 'noun phrase', 'A prime factor present in the factorizations of all given numbers.'],
      ['smallest exponent', 'noun phrase', 'The lowest power chosen for each common prime factor when computing the GCD.'],
      ['Euclidean algorithm', 'noun phrase', 'A fast repeated-division method for finding the greatest common divisor of large numbers.'],
      ['relatively prime', 'adjective phrase', 'Another term for coprime numbers having a greatest common divisor of 1.'],
    ],
  },
  {
    id: 12, category: 'divisibility', en: 'Common Multiples. Least Common Multiple',
    items: [
      ['multiple', 'noun', 'A number divisible by a given number; 12 is a multiple of 4.'],
      ['common multiple', 'noun phrase', 'A number that is a multiple of two or more numbers at the same time, such as 12 and 24 for 4 and 6.'],
      ['least common multiple', 'noun phrase', 'The smallest non-zero common multiple of two or more numbers, denoted LCM(a, b).'],
      ['set of common multiples', 'noun phrase', 'The collection of all shared multiples, such as CM(4, 6) = {0, 12, 24, 36, ...}.'],
      ['common prime factor', 'noun phrase', 'A prime factor appearing in both factorizations, such as 3 and 5 for 75 and 90.'],
      ['unique prime factor', 'noun phrase', 'A prime factor appearing in only one of the factorizations, such as 2 in 90.'],
      ['greatest exponent', 'noun phrase', 'The highest exponent selected for every common and unique prime factor when finding LCM.'],
      ['fraction', 'noun', 'A numerical ratio such as 5/8 or 7/12 added using a common denominator.'],
      ['numerator', 'noun', 'The top integer in a fraction, such as 5 in 5/8.'],
      ['denominator', 'noun', 'The bottom integer in a fraction, such as 8 in 5/8.'],
      ['find a common denominator', 'verb phrase', 'Rewriting fractions with the same denominator using the LCM of their original denominators.'],
      ['least common denominator', 'noun phrase', 'The smallest positive common denominator of two fractions, equal to the LCM of their denominators.'],
    ],
  },
  {
    id: 13, category: 'integers', en: 'The Set of Integers',
    items: [
      ['integer', 'noun', 'Any whole number that is positive, negative, or zero.'],
      ['positive integer', 'noun phrase', 'A natural number greater than zero, such as 1, 2, 3 (or +1, +2, +3).'],
      ['negative integer', 'noun phrase', 'A whole number less than zero written with a minus sign, such as -1, -2, -3.'],
      ['set of integers', 'noun phrase', 'The collection of all negative integers, zero, and positive integers, denoted Z.'],
      ['number line', 'noun phrase', 'A straight line representing positive integers to the right of 0 and negative integers to the left.'],
      ['origin', 'noun', 'The reference point O representing 0 on a number line.'],
      ['positive direction', 'noun phrase', 'The direction from left to right indicated by an arrow on a horizontal number line.'],
      ['negative direction', 'noun phrase', 'The direction from right to left opposite the positive direction on a number line.'],
      ['sea level', 'noun phrase', 'The 0 m reference level used to measure elevations above or below the ocean surface.'],
      ['elevation', 'noun', 'Height above or depth below sea level, such as +3,143 m or -10,971 m.'],
      ['represent', 'verb', 'To express opposite real-life quantities using positive and negative integers.'],
      ['compare', 'verb', 'To determine which integer is greater; -3 > -5 because -3 lies further to the right.'],
    ],
  },
  {
    id: 14, category: 'integers', en: 'Addition and Subtraction of Integers',
    items: [
      ['negative integer', 'noun phrase', 'An integer less than zero, represented to the left of 0 on the number line.'],
      ['positive integer', 'noun phrase', 'An integer greater than zero, such as 1, 2, 3.'],
      ['set of integers', 'noun phrase', 'The set Z = {..., -2, -1, 0, 1, 2, ...}.'],
      ['opposite number', 'noun phrase', 'An integer at the same distance from 0 on the opposite side, such as 3 and -3, whose sum is 0.'],
      ['same sign', 'noun phrase', 'Two integers that are both positive or both negative, such as (-3) + (-5).'],
      ['different signs', 'noun phrase', 'One positive integer and one negative integer, such as (-12) + 9.'],
      ['integer addition', 'noun phrase', 'Combining two integers using sign rules or movements along the number line.'],
      ['integer subtraction', 'noun phrase', 'Subtracting an integer by adding its opposite: a - b = a + (-b).'],
      ['sum', 'noun', 'The total obtained from adding integers, such as (-28) + (-37) = -65.'],
      ['difference', 'noun', 'The result of subtracting one integer from another, such as (-7) - 8 = -15.'],
      ['commutative property', 'noun phrase', 'The addition rule stating (-7) + 11 = 11 + (-7) = 4.'],
      ['associative property', 'noun phrase', 'The addition rule allowing flexible grouping: [2 + (-4)] + (-6) = 2 + [(-4) + (-6)].'],
    ],
  },
  {
    id: 15, category: 'integers', en: 'The Rule of Brackets',
    items: [
      ['rule of brackets', 'noun phrase', 'The rule governing how signs behave when removing or inserting brackets.'],
      ['remove brackets', 'verb phrase', 'To eliminate parentheses from an expression while adjusting signs according to the sign in front.'],
      ['plus sign in front', 'phrase', 'A "+" before brackets, meaning all terms inside keep their original signs when brackets are removed.'],
      ['minus sign in front', 'phrase', 'A "-" before brackets, meaning every term inside must flip its sign when brackets are removed.'],
      ['keep the sign', 'verb phrase', 'Leaving each term\'s "+" or "-" sign unchanged, as in x + (a - b) = x + a - b.'],
      ['change signs', 'verb phrase', 'Flipping "+" to "-" and "-" to "+", as in -(a - b) = -a + b.'],
      ['term', 'noun', 'Each number or variable together with the "+" or "-" sign directly in front of it.'],
      ['group terms', 'verb phrase', 'Enclosing selected terms inside brackets to simplify calculations.'],
      ['rearrange', 'verb', 'To move terms along with their signs into a more convenient order.'],
      ['calculation chain', 'noun phrase', 'A long sequence of additions and subtractions simplified into an algebraic sum.'],
      ['opposite number', 'noun phrase', 'A pair like -23 and +23 that cancel out to zero when grouped together.'],
      ['bracket', 'noun', 'A grouping symbol enclosing part of a mathematical expression.'],
    ],
  },
  {
    id: 16, category: 'integers', en: 'Multiplication of Integers',
    items: [
      ['multiplication', 'noun', 'The operation of multiplying integers, such as (-5) · 3 = -15.'],
      ['factor', 'noun', 'Each integer multiplied in a product, such as -25, -17, and 4.'],
      ['product', 'noun', 'The result of multiplying integers; (-10) · (-15) = 150.'],
      ['different signs', 'noun phrase', 'One positive and one negative factor, which always produce a negative product.'],
      ['same sign', 'noun phrase', 'Two factors that are both positive or both negative, always producing a positive product.'],
      ['positive integer', 'noun phrase', 'An integer greater than 0, such as +6 or 6.'],
      ['negative integer', 'noun phrase', 'An integer less than 0, used to represent debts or expenses like -15,000.'],
      ['sign of the product', 'noun phrase', 'Whether the product is "+" (for same signs) or "-" (for different signs).'],
      ['commutative property', 'noun phrase', 'The multiplication rule stating that 5 · (-12) = (-12) · 5 = -60.'],
      ['associative property', 'noun phrase', 'Grouping factors conveniently, such as [(-25) · 4] · (-17) = (-100) · (-17).'],
      ['distributive property', 'noun phrase', 'Expanding or factoring products over sums: a · (b + c) = a · b + a · c.'],
      ['calculate reasonably', 'verb phrase', 'Applying integer properties to group friendly numbers and compute mentally.'],
    ],
  },
  {
    id: 17, category: 'integers', en: 'Divisibility. Divisors and Multiples of an Integer',
    items: [
      ['exact division', 'noun phrase', 'Integer division a : b = q where a = b · q and b ≠ 0 with zero remainder.'],
      ['divisible', 'adjective', 'Dividing evenly in Z; -35 is divisible by 7 because -35 = 7 · (-5).'],
      ['divisor', 'noun', 'An integer b that divides evenly into a; 3 is a divisor of -12.'],
      ['multiple', 'noun', 'An integer a divisible by b; -35 is a multiple of -7.'],
      ['sign of the quotient', 'noun phrase', 'Positive (+) when dividend and divisor have the same sign, and negative (-) when signs differ.'],
      ['quotient', 'noun', 'The result of dividing one integer by another, such as (-135) : (-9) = 15.'],
      ['positive divisor', 'noun phrase', 'A natural-number divisor greater than 0, such as 1, 2, and 4 for the integer 4.'],
      ['common divisor', 'noun phrase', 'An integer that divides two given integers evenly, such as -2, -1, 1, and 2 for 4 and 6.'],
      ['integer', 'noun', 'Any positive, negative, or zero whole number in the set Z.'],
      ['set of divisors', 'noun phrase', 'All positive and negative divisors of an integer, such as D(-9) = {1, -1, 3, -3, 9, -9}.'],
      ['set of multiples', 'noun phrase', 'All integer multiples of a number, such as M(4) = {..., -8, -4, 0, 4, 8, ...}.'],
      ['opposite number', 'noun phrase', 'Used to pair every positive divisor with its negative counterpart when listing integer divisors.'],
    ],
  },
  {
    id: 18, category: 'geometry2d', en: 'Equilateral Triangle. Square. Regular Hexagon',
    items: [
      ['equilateral triangle', 'noun phrase', 'A triangle with three equal sides and three 60° angles.'],
      ['square', 'noun', 'A quadrilateral with four equal sides and four 90° right angles.'],
      ['regular hexagon', 'noun phrase', 'A six-sided polygon with six equal sides and six 120° angles formed by six equilateral triangles.'],
      ['vertex', 'noun', 'A corner point where two sides of a polygon meet.'],
      ['side', 'noun', 'One of the straight line segments forming the boundary of a polygon.'],
      ['angle', 'noun', 'The corner formed by two adjacent sides of a polygon, measuring 60° in an equilateral triangle.'],
      ['diagonal', 'noun', 'A segment connecting two non-adjacent vertices of a polygon.'],
      ['main diagonal', 'noun phrase', 'One of the three equal diagonals AD, BE, and CF passing through the center of a regular hexagon.'],
      ['equal', 'adjective', 'Having the exact same length or angle measure.'],
      ['set square', 'noun phrase', 'A triangular drawing instrument used with 60° or 90° corners to construct shapes.'],
      ['ruler', 'noun', 'A straightedge tool used to draw and measure line segments.'],
      ['protractor', 'noun', 'A semicircular measuring tool used to check angle sizes such as 120°.'],
    ],
  },
  {
    id: 19, category: 'geometry2d', en: 'Rectangle. Rhombus. Parallelogram. Isosceles Trapezoid',
    items: [
      ['rectangle', 'noun', 'A quadrilateral with four right angles, equal opposite sides, and equal diagonals.'],
      ['rhombus', 'noun', 'A quadrilateral with four equal sides and perpendicular diagonals.'],
      ['parallelogram', 'noun', 'A quadrilateral whose opposite sides are parallel and equal, and whose diagonals bisect each other.'],
      ['isosceles trapezoid', 'noun phrase', 'A trapezoid with two parallel bases and two equal non-parallel lateral sides.'],
      ['opposite sides', 'noun phrase', 'Two sides across from each other in a quadrilateral, such as AB and CD.'],
      ['opposite angles', 'noun phrase', 'Two angles across from each other in a quadrilateral, which are equal in a parallelogram.'],
      ['diagonal', 'noun', 'A segment joining opposite vertices, such as AC and BD.'],
      ['perpendicular', 'adjective', 'Intersecting at a 90° right angle, as the diagonals of a rhombus do.'],
      ['parallel', 'adjective', 'Always the same distance apart and never intersecting, like the bases of a trapezoid.'],
      ['midpoint', 'noun', 'The center point where the two diagonals of a parallelogram bisect each other.'],
      ['base', 'noun', 'Either of the two parallel sides (major base or minor base) of a trapezoid.'],
      ['lateral side', 'noun phrase', 'Either of the two non-parallel side edges of a trapezoid.'],
    ],
  },
  {
    id: 20, category: 'geometry2d', en: 'Perimeter and Area of Some Quadrilaterals',
    items: [
      ['perimeter', 'noun', 'The total distance around the outside boundary of a closed shape, such as C = 4a for a square.'],
      ['area', 'noun', 'The amount of flat surface inside a 2D figure, such as S = a · b for a rectangle.'],
      ['quadrilateral', 'noun', 'A four-sided polygon including squares, rectangles, parallelograms, rhombuses, and trapezoids.'],
      ['trapezoid', 'noun', 'A quadrilateral with one pair of parallel sides whose area is S = (a + b)h / 2.'],
      ['isosceles trapezoid', 'noun phrase', 'A trapezoid with equal lateral sides and equal base angles.'],
      ['parallelogram', 'noun', 'A quadrilateral whose area equals base times height: S = a · h.'],
      ['rhombus', 'noun', 'A quadrilateral whose area equals half the product of its two diagonals: S = (AC · BD) / 2.'],
      ['formula', 'noun', 'A mathematical rule expressing perimeter or area using side lengths and heights.'],
      ['height', 'noun', 'The perpendicular distance between the base and opposite side of a parallelogram or trapezoid.'],
      ['base', 'noun', 'The reference side of a parallelogram or parallel side of a trapezoid.'],
      ['diagonal', 'noun', 'A segment joining opposite corners of a rhombus used to compute its area.'],
      ['dimension', 'noun', 'A measurable length or width of a room or tile, converted to matching units before calculating.'],
    ],
  },
  {
    id: 21, category: 'symmetry', en: 'Figures with an Axis of Symmetry',
    items: [
      ['symmetric figure', 'noun phrase', 'A shape that can be divided into two mirror-image halves, such as a butterfly or letter A.'],
      ['axis of symmetry', 'noun phrase', 'A straight line dividing a figure into two halves that overlap perfectly when folded.'],
      ['fold', 'verb', 'To bend a paper shape along a line to test whether both sides match.'],
      ['overlap perfectly', 'verb phrase', 'To cover one another completely without any part sticking out when folded.'],
      ['plane figure', 'noun phrase', 'A flat two-dimensional shape such as a circle, square, rectangle, or isosceles trapezoid.'],
      ['line segment', 'noun phrase', 'A straight segment AB whose single axis of symmetry is its perpendicular bisector.'],
      ['midpoint', 'noun', 'The center point M through which the axis of symmetry of segment AB passes.'],
      ['perpendicular', 'adjective', 'Forming a 90° angle with segment AB along its axis of symmetry.'],
      ['balanced', 'adjective', 'Evenly proportioned on both sides of an axis of symmetry in art and architecture.'],
      ['harmony', 'noun', 'Visual balance seen in symmetric natural forms like snowflakes and starfish.'],
      ['unfold', 'verb', 'To open a folded sheet of paper after cutting to reveal a symmetric design.'],
      ['coincide', 'verb', 'To land directly on top of one another when folded along an axis of symmetry.'],
    ],
  },
  {
    id: 22, category: 'symmetry', en: 'Figures with a Center of Symmetry',
    items: [
      ['center of symmetry', 'noun phrase', 'A central point O around which a 180° half-turn maps a figure onto itself.'],
      ['figures with a center of symmetry', 'noun phrase', 'Shapes such as circles, parallelograms, rectangles, and regular hexagons that match after a half-turn.'],
      ['rotate half a turn', 'verb phrase', 'To turn a figure by exactly 180° around a fixed point O.'],
      ['coincide', 'verb', 'To match the original outline completely after rotating 180°.'],
      ['original position', 'noun phrase', 'The starting placement of a shape before rotating it half a turn.'],
      ['intersection', 'noun', 'The crossing point of two diagonals, which serves as the center of symmetry of a rectangle.'],
      ['diagonal', 'noun', 'A segment joining opposite vertices of a rectangle, rhombus, or parallelogram.'],
      ['main diagonal', 'noun phrase', 'One of the three diagonals AD, BE, CF intersecting at the center of symmetry of a regular hexagon.'],
      ['equal', 'adjective', 'Having the same length, such as the six sides of a regular hexagon.'],
      ['set square', 'noun phrase', 'A triangular geometry tool used to construct symmetric polygons.'],
      ['ruler', 'noun', 'A straightedge used to draw diagonals and locate centers of symmetry.'],
      ['protractor', 'noun', 'An angle-measuring tool used to verify 180° rotations and polygon angles.'],
    ],
  },
  {
    id: 23, category: 'fractions', en: 'Extending Fractions. Equal Fractions',
    items: [
      ['fraction', 'noun', 'An expression a/b where a and b are integers and b ≠ 0.'],
      ['numerator', 'noun', 'The top integer a of a fraction a/b, such as -2 in -2/5.'],
      ['denominator', 'noun', 'The bottom non-zero integer b of a fraction a/b.'],
      ['integer', 'noun', 'Any whole number a, which can be written as a fraction with denominator 1: a/1.'],
      ['equal fractions', 'noun phrase', 'Two fractions representing the exact same value, such as 2/5 and 4/10.'],
      ['equality rule', 'noun phrase', 'The rule stating that a/b = c/d if and only if a · d = b · c.'],
      ['basic property', 'noun phrase', 'Multiplying or dividing both numerator and denominator by the same non-zero integer yields an equal fraction.'],
      ['common divisor', 'noun phrase', 'A shared integer divisor used to divide both numerator and denominator when simplifying.'],
      ['positive denominator', 'noun phrase', 'Writing a fraction with b > 0, such as rewriting 3/(-4) as -3/4.'],
      ['simplify', 'verb', 'To divide both numerator and denominator by a common divisor greater than 1.'],
      ['simplest form', 'noun phrase', 'A fraction reduced so its numerator and denominator have no common divisors other than 1 and -1.'],
      ['irreducible fraction', 'noun phrase', 'A fraction such as -3/7 that cannot be simplified any further.'],
    ],
  },
  {
    id: 24, category: 'fractions', en: 'Comparing Fractions. Positive Mixed Numbers',
    items: [
      ['comparing fractions', 'noun phrase', 'Determining which of two fractions is greater or smaller.'],
      ['positive mixed number', 'noun phrase', 'A positive number written as a whole part plus a fractional part less than 1, such as 1 1/2.'],
      ['common denominator', 'noun phrase', 'A shared positive denominator used to compare fractions with different denominators.'],
      ['find a common denominator', 'verb phrase', 'Rewriting fractions so they share the same positive denominator.'],
      ['lowest common multiple', 'noun phrase', 'The smallest positive common multiple (LCM) of denominators chosen as the common denominator.'],
      ['numerator', 'noun', 'The top integer compared directly once fractions share a positive denominator.'],
      ['denominator', 'noun', 'The bottom integer made positive before comparing fractions.'],
      ['integer', 'noun', 'Any positive, negative, or zero whole number in a fraction.'],
      ['whole part', 'noun phrase', 'The integer part of a positive mixed number, such as 3 in 3 4/5.'],
      ['fractional part', 'noun phrase', 'The proper fraction part of a mixed number, always strictly less than 1.'],
      ['ascending order', 'noun phrase', 'Arranging fractions from smallest to largest.'],
      ['greater than', 'phrase', 'The comparison relation >; for example, -21/36 is greater than -22/36.'],
    ],
  },
  {
    id: 25, category: 'fractions', en: 'Addition and Subtraction of Fractions',
    items: [
      ['fraction addition', 'noun phrase', 'Adding two fractions by adding numerators over a common denominator.'],
      ['fraction subtraction', 'noun phrase', 'Subtracting two fractions by subtracting numerators over a common denominator.'],
      ['same denominator', 'noun phrase', 'Fractions sharing the exact same bottom number, allowing direct addition of numerators.'],
      ['different denominators', 'noun phrase', 'Fractions with unequal bottom numbers that must first be rewritten with a common denominator.'],
      ['opposite number', 'noun phrase', 'A fraction -a/b whose sum with a/b equals zero.'],
      ['sum', 'noun', 'The result of adding two or more fractions together.'],
      ['difference', 'noun', 'The result of subtracting one fraction from another.'],
      ['commutative property', 'noun phrase', 'The property stating that changing the order of added fractions gives the same sum.'],
      ['associative property', 'noun phrase', 'The property allowing fractions to be grouped conveniently during addition.'],
      ['common denominator', 'noun phrase', 'A shared positive denominator found before adding or subtracting unlike fractions.'],
      ['rule of brackets', 'noun phrase', 'The sign rule applied when removing brackets in fraction expression chains.'],
      ['simplify', 'verb', 'To reduce the final fraction answer to its simplest form.'],
    ],
  },
  {
    id: 26, category: 'fractions', en: 'Multiplication and Division of Fractions',
    items: [
      ['multiplication', 'noun', 'Multiplying two fractions by multiplying numerators together and denominators together.'],
      ['division', 'noun', 'Dividing by a non-zero fraction by multiplying by its reciprocal.'],
      ['reciprocal fraction', 'noun phrase', 'The inverted fraction b/a of a non-zero fraction a/b whose product with a/b equals 1.'],
      ['numerator', 'noun', 'The top integer multiplied across when finding the product of fractions.'],
      ['denominator', 'noun', 'The bottom non-zero integer multiplied across in fraction multiplication.'],
      ['product', 'noun', 'The resulting fraction from multiplying two or more fractions.'],
      ['quotient', 'noun', 'The resulting fraction from dividing one fraction by another.'],
      ['commutative property', 'noun phrase', 'The multiplication property stating that (a/b) · (c/d) = (c/d) · (a/b).'],
      ['associative property', 'noun phrase', 'The property allowing flexible grouping of three or more multiplied fractions.'],
      ['distributive property', 'noun phrase', 'The property expanding fraction multiplication over addition: a(b + c) = ab + ac.'],
      ['multiply by one', 'verb phrase', 'Multiplying any fraction by 1 leaves its value unchanged.'],
      ['simplify', 'verb', 'To reduce a product or quotient of fractions to simplest form.'],
    ],
  },
  {
    id: 27, category: 'fractions', en: 'Two Classical Problems About Fractions',
    items: [
      ['fraction', 'noun', 'A ratio a/b representing part of a whole quantity.'],
      ['value of a fraction', 'noun phrase', 'The amount equal to m/n of a given number a, calculated as a · (m/n).'],
      ['given number', 'noun phrase', 'The starting whole quantity a from which a fractional part is calculated.'],
      ['solve', 'verb', 'To find the answer to a real-world fraction word problem using multiplication or division.'],
      ['maximum speed', 'noun phrase', 'The highest speed reached, such as 120 km/h for a cheetah or 80 km/h for a lion.'],
      ['cheetah', 'noun', 'The fastest running land animal used in textbook fraction multiplication examples.'],
      ['savings', 'noun', 'Money saved up, used in examples finding a total from a fractional part.'],
      ['calculate', 'verb', 'To compute a quantity using arithmetic rules.'],
      ['rule', 'noun', 'The formula a · (m/n) or b : (m/n) used to solve fraction problems.'],
      ['discount', 'noun', 'A price reduction such as 30% off during a sale.'],
      ['item', 'noun', 'An individual product sold in a store or supermarket.'],
      ['supermarket', 'noun', 'A large store used in word problems about discounted items.'],
    ],
  },
  {
    id: 28, category: 'decimals', en: 'Decimals',
    items: [
      ['decimal fraction', 'noun phrase', 'A fraction whose denominator is a power of 10, such as 17/10, 34/100, or -25/1000.'],
      ['decimal number', 'noun phrase', 'A number written using a decimal separator, such as 0.34 or -4.2.'],
      ['negative decimal', 'noun phrase', 'A decimal number less than zero written with a minus sign, such as -4.2°C.'],
      ['positive decimal', 'noun phrase', 'A decimal number greater than zero, such as 1.7.'],
      ['opposite number', 'noun phrase', 'Two decimals like -1.7 and 1.7 at equal distance from 0 whose sum is 0.'],
      ['integer part', 'noun phrase', 'The whole-number digits located to the left of the decimal point.'],
      ['decimal part', 'noun phrase', 'The fractional digits located to the right of the decimal point.'],
      ['tenths', 'noun', 'The first place to the right of the decimal point, representing 1/10.'],
      ['hundredths', 'noun', 'The second place to the right of the decimal point, representing 1/100.'],
      ['thousandths', 'noun', 'The third place to the right of the decimal point, representing 1/1000.'],
      ['decimal point', 'noun phrase', 'The dot or comma separating the integer part from the decimal part.'],
      ['compare', 'verb', 'To order two decimals using < or >; for example, -4.2 < -2.4.'],
    ],
  },
  {
    id: 29, category: 'decimals', en: 'Calculations with Decimals',
    items: [
      ['decimal addition', 'noun phrase', 'Adding positive or negative decimal numbers by aligning place values and applying sign rules.'],
      ['decimal subtraction', 'noun phrase', 'Subtracting a decimal by adding its opposite: a - b = a + (-b).'],
      ['decimal multiplication', 'noun phrase', 'Multiplying decimal numbers and determining the sign and decimal places of the product.'],
      ['decimal division', 'noun phrase', 'Dividing decimal numbers while applying sign rules for quotients.'],
      ['same sign', 'noun phrase', 'Two decimals that are both positive or both negative, giving a positive product or quotient.'],
      ['different signs', 'noun phrase', 'One positive and one negative decimal, giving a negative product or quotient.'],
      ['opposite number', 'noun phrase', 'A decimal such as -11.5 and +11.5 whose sum equals 0.'],
      ['rule of brackets', 'noun phrase', 'The sign rule applied when removing brackets in decimal expressions.'],
      ['commutative property', 'noun phrase', 'Rearranging terms in decimal addition or multiplication without changing the result.'],
      ['associative property', 'noun phrase', 'Grouping friendly decimals together, such as (3.45 + 8.55) - 5.7.'],
      ['distributive property', 'noun phrase', 'Factoring or expanding decimal products: a · (b + c) = a · b + a · c.'],
      ['value of an expression', 'noun phrase', 'The numerical result obtained after evaluating a decimal expression.'],
    ],
  },
  {
    id: 30, category: 'decimals', en: 'Rounding and Estimation',
    items: [
      ['rounding', 'noun', 'Approximating a number to a specified place value, such as rounding 24.037 to 24.0.'],
      ['estimation', 'noun', 'Finding an approximate answer quickly by rounding numbers before calculating.'],
      ['rounding place', 'noun phrase', 'The target place value digit examined when rounding a number.'],
      ['ones place', 'noun phrase', 'The units place immediately to the left of the decimal point.'],
      ['tenths place', 'noun phrase', 'The first decimal place to the right of the decimal point.'],
      ['thousandths place', 'noun phrase', 'The third decimal place; 3.14159 rounded to the thousandths place is 3.142.'],
      ['tens place', 'noun phrase', 'The second integer place from the right; 2,156.8 rounded to the tens place is 2,160.'],
      ['decimal part', 'noun phrase', 'Digits after the rounding place in the fractional section, which are dropped when rounding.'],
      ['integer part', 'noun phrase', 'Digits after the rounding place in the whole-number section, which are replaced with zeros.'],
      ['opposite number', 'noun phrase', 'Used when rounding negative decimals by rounding the positive opposite first and keeping the minus sign.'],
      ['approximately equal to', 'phrase', 'The relation denoted by ≈, showing a rounded value is close to the exact value.'],
      ['estimate', 'verb', 'To approximate a sum, product, or weight quickly in real-life decisions.'],
    ],
  },
  {
    id: 31, category: 'decimals', en: 'Some Problems About Ratio and Percentage',
    items: [
      ['ratio', 'noun', 'The quotient of dividing two numbers a and b (b ≠ 0), written as a : b or a/b.'],
      ['percentage', 'noun', 'The ratio of two numbers expressed per hundred, calculated as (a/b) · 100%.'],
      ['interest rate', 'noun phrase', 'The annual percentage earned on a bank deposit, such as 7.4% per year.'],
      ['profit', 'noun', 'Financial gain earned when selling price exceeds cost price.'],
      ['loss', 'noun', 'Financial deficit incurred when selling price is below cost price.'],
      ['cost price', 'noun phrase', 'The initial purchase or production cost of an item before profit or loss.'],
      ['discount', 'noun', 'A percentage reduction off the listed price during a promotion.'],
      ['deposit', 'noun', 'Money placed into a bank savings account to earn interest.'],
      ['vote', 'noun', 'A ballot cast in a class election, often analyzed as a percentage of total votes.'],
      ['oxygen', 'noun', 'A gas making up approximately 21% of Earth\'s air volume.'],
      ['carbohydrate', 'noun', 'A nutrient measured in grams and percentage in food nutrition facts.'],
      ['fiber', 'noun', 'A dietary nutrient tracked in grams per serving in nutrition tables.'],
    ],
  },
  {
    id: 32, category: 'geometry_basic', en: 'Point and Line',
    items: [
      ['point', 'noun', 'A basic geometric location denoted by a capital letter such as A, B, or C.'],
      ['line', 'noun', 'An infinite straight path with no thickness, denoted by a lowercase letter like d.'],
      ['belong to', 'verb phrase', 'Describing a point M lying on line d, written as M ∈ d.'],
      ['not belong to', 'phrase', 'Describing a point N lying outside line d, written as N ∉ d.'],
      ['distinct points', 'noun phrase', 'Two or more separate points that do not coincide; one unique line passes through two distinct points.'],
      ['collinear points', 'noun phrase', 'Three or more points lying on the exact same straight line.'],
      ['non-collinear points', 'noun phrase', 'Three or more points that do not all lie on any single straight line.'],
      ['parallel lines', 'noun phrase', 'Two lines in the same plane that have no common points, written as a || b.'],
      ['intersecting lines', 'noun phrase', 'Two lines that cross at exactly one common point.'],
      ['intersection point', 'noun phrase', 'The single shared point P where two intersecting lines cross.'],
      ['coinciding lines', 'noun phrase', 'Two lines that occupy the exact same set of points.'],
      ['pairwise intersecting', 'adjective phrase', 'Lines drawn through pairs of non-collinear points such that every pair intersects.'],
    ],
  },
  {
    id: 33, category: 'geometry_basic', en: 'Point Between Two Points. Ray',
    items: [
      ['point between two points', 'noun phrase', 'A point B lying on the segment between collinear points A and C.'],
      ['ray', 'noun', 'A part of a line starting at an origin O and extending infinitely in one direction.'],
      ['origin', 'noun', 'The fixed starting point O of a ray Ox.'],
      ['opposite rays', 'noun phrase', 'Two rays Ox and Oy sharing origin O and forming a straight line together.'],
      ['same side', 'noun phrase', 'Points A and B lying on the same side of point C when B is between A and C.'],
      ['different sides', 'noun phrase', 'Points A and C lying on opposite sides of point B when B is between them.'],
      ['distinct points', 'noun phrase', 'Two separate points A and B determining a unique straight line.'],
      ['collinear points', 'noun phrase', 'Three or more points lying on the same straight line.'],
      ['solar eclipse', 'noun phrase', 'An astronomical alignment where the Moon lies directly between the Sun and the Earth.'],
      ['lunar eclipse', 'noun phrase', 'An astronomical alignment where the Earth lies directly between the Sun and the Moon.'],
      ['diagonal', 'noun', 'A segment connecting opposite vertices of a quadrilateral.'],
      ['intersection', 'noun', 'The common crossing point of two segments or lines.'],
    ],
  },
  {
    id: 34, category: 'geometry_basic', en: 'Segment. Length of a Segment',
    items: [
      ['segment', 'noun', 'A figure consisting of two endpoints A and B and all points lying between them.'],
      ['endpoint', 'noun', 'Either of the two boundary points A and B of a segment AB.'],
      ['length', 'noun', 'The positive number measuring how long a segment is.'],
      ['distance', 'noun', 'The length of segment AB, representing how far apart points A and B are.'],
      ['unit of length', 'noun phrase', 'Standard measurement units such as millimeter (mm), centimeter (cm), meter (m), and kilometer (km).'],
      ['measure', 'verb', 'To find the exact length of a segment using a calibrated ruler.'],
      ['equal', 'adjective', 'Describing two segments AB and CD that have the exact same length: AB = CD.'],
      ['shorter', 'adjective', 'Having a smaller length than another segment, such as 23 mm < 4 cm.'],
      ['longer', 'adjective', 'Having a greater length than another segment, written as CD > AB.'],
      ['compass', 'noun', 'A geometry instrument used to compare segment lengths or draw circles.'],
      ['ruler', 'noun', 'A straight measuring stick marked with centimeters and millimeters.'],
      ['coincide', 'verb', 'To occupy the exact same location, resulting in a distance of 0 between two points.'],
    ],
  },
  {
    id: 35, category: 'geometry_basic', en: 'Midpoint of a Segment',
    items: [
      ['midpoint', 'noun', 'The point I lying between endpoints A and B such that IA = IB = AB / 2.'],
      ['segment', 'noun', 'A straight line piece bounded by two endpoints.'],
      ['lie between', 'verb phrase', 'To be positioned on the straight path connecting two endpoints A and B.'],
      ['equidistant', 'adjective', 'At an equal distance from both endpoints of a segment.'],
      ['endpoint', 'noun', 'Either of the two end points bounding a line segment.'],
      ['fold in half', 'verb phrase', 'To bend a string or strip so its two ends meet, locating its midpoint.'],
      ['coincide', 'verb', 'To meet at the exact same point when folding a segment in half.'],
      ['distance', 'noun', 'The length from the midpoint to either endpoint, equal to half the total length.'],
      ['seesaw', 'noun', 'A playground board balanced on a central axle placed at its midpoint.'],
      ['axis', 'noun', 'The central pivot line positioned at the midpoint of a seesaw.'],
      ['length', 'noun', 'The total measure of a segment; AM = 2 cm when M is the midpoint of a 4 cm segment.'],
      ['bisect', 'verb', 'To divide a segment into two equal halves.'],
    ],
  },
  {
    id: 36, category: 'geometry_basic', en: 'Angle',
    items: [
      ['angle', 'noun', 'A geometric figure formed by two rays sharing a common vertex.'],
      ['vertex', 'noun', 'The common endpoint O where the two sides of an angle meet.'],
      ['side', 'noun', 'Either of the two rays Ox and Oy forming an angle xOy.'],
      ['ray', 'noun', 'A half-line starting at the vertex and extending infinitely along one side of an angle.'],
      ['straight angle', 'noun phrase', 'An angle formed by two opposite rays, creating a straight line.'],
      ['opposite rays', 'noun phrase', 'Two rays sharing an endpoint and pointing in opposite directions to form a straight angle.'],
      ['interior point', 'noun phrase', 'A point M lying inside the region between the two sides of a non-straight angle.'],
      ['region', 'noun', 'The area bounded by the two rays of an angle.'],
      ['symbol', 'noun', 'The angle notation ∠xOy used in geometry.'],
      ['form', 'verb', 'To create an angle from two rays sharing a common origin.'],
      ['shooting angle', 'noun phrase', 'The angle formed between a soccer ball and the two goalposts.'],
      ['goalpost', 'noun', 'Either vertical post defining the sides of a soccer shooting angle.'],
    ],
  },
  {
    id: 37, category: 'geometry_basic', en: 'Angle Measure',
    items: [
      ['angle measure', 'noun phrase', 'The numerical size of an angle in degrees, ranging from 0° to 180°.'],
      ['protractor', 'noun', 'A semicircular geometry tool centered at the vertex to measure angles.'],
      ['degree', 'noun', 'The standard unit of angle measurement denoted by °, such as 90° or 110°.'],
      ['right angle', 'noun phrase', 'An angle whose measure is exactly 90°.'],
      ['acute angle', 'noun phrase', 'An angle strictly greater than 0° and strictly less than 90°.'],
      ['obtuse angle', 'noun phrase', 'An angle strictly greater than 90° and strictly less than 180°.'],
      ['straight angle', 'noun phrase', 'An angle whose measure is exactly 180°.'],
      ['equal angles', 'noun phrase', 'Two angles having identical degree measures: ∠xAy = ∠mCn.'],
      ['greater than', 'phrase', 'Having a larger degree measure, such as 110° > 50°.'],
      ['smaller than', 'phrase', 'Having a smaller degree measure, such as 50° < 110°.'],
      ['estimate', 'verb', 'To judge an angle\'s approximate size by eye before measuring with a protractor.'],
      ['set square', 'noun phrase', 'A triangular geometry tool used to check whether an angle is a 90° right angle.'],
    ],
  },
  {
    id: 38, category: 'statistics', en: 'Data and Data Collection',
    items: [
      ['data', 'noun', 'Information, facts, or numbers collected for statistical analysis.'],
      ['numerical data', 'noun phrase', 'Data recorded as numbers, such as daily temperatures in °C.'],
      ['data collection', 'noun phrase', 'Gathering information through surveys, questionnaires, observations, or experiments.'],
      ['reasonable', 'adjective', 'Logical and realistic within context, such as a class size of 38 students.'],
      ['unreasonable', 'adjective', 'Out of place or impossible in context, such as listing bacteria as a plant.'],
      ['survey', 'noun', 'Collecting data by asking a group of people questions.'],
      ['questionnaire', 'noun', 'A written or digital form of questions used in a survey.'],
      ['observation', 'noun', 'Collecting data by watching and counting events or traits directly.'],
      ['experiment', 'noun', 'A repeatable test such as tossing a coin to record outcomes.'],
      ['heads', 'noun', 'The face of a coin showing its numerical denomination or main emblem.'],
      ['tails', 'noun', 'The opposite face of a coin opposite heads.'],
      ['existing source', 'noun phrase', 'Reliable data retrieved from published tables, books, or official websites.'],
    ],
  },
  {
    id: 39, category: 'statistics', en: 'Statistical Tables and Pictographs',
    items: [
      ['statistical table', 'noun phrase', 'A table organizing collected data into rows and columns for clear reading.'],
      ['pictograph', 'noun', 'A visual chart using repeated picture symbols to represent data quantities.'],
      ['represent', 'verb', 'To stand for a specific quantity using a picture icon.'],
      ['analyze', 'verb', 'To examine a table or chart to find patterns, totals, and comparisons.'],
      ['symbol', 'noun', 'A simple picture icon such as a book or soccer ball used in a pictograph.'],
      ['key', 'noun', 'The legend explaining how many items each symbol in a pictograph represents.'],
      ['quantity', 'noun', 'The counted number of items in a category.'],
      ['row', 'noun', 'A horizontal line of entries in a statistical table.'],
      ['column', 'noun', 'A vertical line of entries in a statistical table.'],
      ['medal', 'noun', 'An award such as gold, silver, or bronze tracked in tournament tables.'],
      ['data entry', 'noun phrase', 'An individual recorded value placed into a statistical table.'],
      ['survey', 'noun', 'An investigation gathering responses to build a statistical table.'],
    ],
  },
  {
    id: 40, category: 'statistics', en: 'Column Chart',
    items: [
      ['column chart', 'noun phrase', 'A graph using vertical rectangular bars of equal width to compare data values.'],
      ['horizontal axis', 'noun phrase', 'The bottom reference line displaying categories such as classes or years.'],
      ['vertical axis', 'noun phrase', 'The upright reference line showing numerical values and scales.'],
      ['rectangle', 'noun', 'A vertical bar in a column chart whose height matches its data value.'],
      ['height', 'noun', 'The vertical length of a column representing a category\'s value.'],
      ['width', 'noun', 'The horizontal thickness of each column, kept identical across the chart.'],
      ['label', 'noun', 'Text identifying the chart title, axes, or exact data values above columns.'],
      ['scale', 'noun', 'Evenly spaced numerical intervals marked along the vertical axis.'],
      ['trend', 'noun', 'The general upward or downward pattern observed across columns over time.'],
      ['increase', 'verb', 'To rise in column height from one period to the next.'],
      ['decrease', 'verb', 'To drop in column height from one period to the next.'],
      ['data analysis', 'noun phrase', 'Interpreting a column chart to find maximum, minimum, and trends.'],
    ],
  },
  {
    id: 41, category: 'statistics', en: 'Double Column Chart',
    items: [
      ['double column chart', 'noun phrase', 'A chart placing two colored columns side by side for each category to compare two datasets.'],
      ['double horizontal bar chart', 'noun phrase', 'A horizontal chart comparing two datasets using paired horizontal bars.'],
      ['compare', 'verb', 'To evaluate differences between two groups side by side, such as Class 6A and Class 6B.'],
      ['legend', 'noun', 'The color key identifying which dataset each column color represents.'],
      ['horizontal axis', 'noun phrase', 'The bottom axis listing the compared categories.'],
      ['vertical axis', 'noun phrase', 'The upright axis measuring the numerical scale.'],
      ['height', 'noun', 'The vertical length of each paired rectangle corresponding to its data value.'],
      ['width', 'noun', 'The equal horizontal thickness shared by all bars in the chart.'],
      ['data analysis', 'noun phrase', 'Examining paired columns to compare trends and differences across groups.'],
      ['trend', 'noun', 'The overall direction of change observed across categories or years.'],
      ['increase', 'verb', 'To grow higher from one category or period to the next.'],
      ['decrease', 'verb', 'To fall lower from one category or period to the next.'],
    ],
  },
  {
    id: 42, category: 'probability', en: 'Possible Outcomes and Events in Games and Experiments',
    items: [
      ['possible outcome', 'noun phrase', 'Any single result that can happen in a game or experiment, such as rolling 1 to 6.'],
      ['event', 'noun', 'A specific condition or outcome of interest that may occur or not occur in a trial.'],
      ['game', 'noun', 'A structured activity with chance outcomes, such as the Secret Door game.'],
      ['experiment', 'noun', 'A repeatable random procedure such as tossing two coins.'],
      ['randomly', 'adverb', 'Choosing without looking so every item has a fair chance.'],
      ['roll a die', 'verb phrase', 'To throw a six-sided cube and observe the number of dots on top.'],
      ['toss a coin', 'verb phrase', 'To flip a coin and observe whether it lands on heads or tails.'],
      ['heads', 'noun', 'The face of a coin showing its numerical value.'],
      ['tails', 'noun', 'The emblem side of a coin opposite heads.'],
      ['total number of dots', 'noun phrase', 'The sum of dots appearing on the top faces of rolled dice.'],
      ['occur', 'verb', 'To happen during a turn of a game or experiment.'],
      ['winner', 'noun', 'The player achieving the winning event condition in a probability game.'],
    ],
  },
];

export const GRADE6_LESSONS: Grade6Lesson[] = RAW_GRADE6_LESSONS.map((l) => ({
  id: l.id,
  category: l.category,
  categoryLabel: CATEGORY_LABELS[l.category] || 'Grade 6 Math',
  en: l.en,
  vocab: l.items.map(([word, pos, def]) => ({ word, pos, def })),
}));

const ALL_GRADE6_VOCAB: Grade6VocabItem[] = GRADE6_LESSONS.flatMap((l) => l.vocab);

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
 * Generates a fresh multiple-choice English math vocabulary QuestionVariant for a Grade 6 lesson (1–42),
 * using the 5-tier length & part-of-speech distractor matching algorithm from the HTML bank.
 */
export function buildGrade6LessonVariant(lessonId: number, fixedWord?: string): QuestionVariant | null {
  const lesson = GRADE6_LESSONS.find((l) => l.id === lessonId);
  if (!lesson || lesson.vocab.length === 0) return null;

  const currentTerm = fixedWord
    ? lesson.vocab.find((v) => v.word.toLowerCase() === fixedWord.toLowerCase()) || lesson.vocab[0]
    : lesson.vocab[Math.floor(Math.random() * lesson.vocab.length)];

  const targetLen = getCleanLetterCount(currentTerm.word);
  const targetPos = currentTerm.pos;
  const seenWords = new Set<string>([currentTerm.word.toLowerCase()]);
  const distractors: Grade6VocabItem[] = [];

  const pickFromPool = (pool: Grade6VocabItem[]) => {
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
  pickFromPool(ALL_GRADE6_VOCAB.filter((v) => getCleanLetterCount(v.word) === targetLen && v.pos === targetPos));
  // Tier 4: Across all lessons, exact same letter count
  pickFromPool(ALL_GRADE6_VOCAB.filter((v) => getCleanLetterCount(v.word) === targetLen));
  // Tier 5: Closest letter count fallback
  if (distractors.length < 3) {
    const remaining = shuffle(ALL_GRADE6_VOCAB)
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
    { optionId: 'B', latex: distractors[0]?.word || 'variable' },
    { optionId: 'C', latex: distractors[1]?.word || 'factor' },
    { optionId: 'D', latex: distractors[2]?.word || 'integer' },
  ];

  const isBoss = lessonId === GRADE6_LESSONS.length;
  const stageCode = `W1-S${String(lessonId).padStart(2, '0')}`;

  return {
    variantId: `${stageCode}::${currentTerm.word}`,
    questionLatex: currentTerm.def,
    storyContext: isBoss
      ? `BOSS TRIAL — Lesson ${lesson.id}: ${lesson.en}. Decode the sacred Grade 6 term to shatter the final crystal seal!`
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
