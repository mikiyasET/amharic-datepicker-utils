const assert = require('node:assert');
const test = require('node:test');

const u = require('../dist/index.js');

test('Core Date Conversions - 3-argument & Overloaded calls', () => {
  // 1. Numbers
  const eth1 = u.toEthiopian(2023, 9, 12);
  assert.deepStrictEqual(eth1, { year: 2016, month: 1, day: 1 });

  // 2. Date object
  const d = new Date(2023, 8, 12); // September is month 8 (0-indexed)
  const eth2 = u.toEthiopian(d);
  assert.deepStrictEqual(eth2, { year: 2016, month: 1, day: 1 });

  // 3. ISO string
  const eth3 = u.toEthiopian('2023-09-12');
  assert.deepStrictEqual(eth3, { year: 2016, month: 1, day: 1 });

  // 4. Object
  const eth4 = u.toEthiopian({ year: 2023, month: 9, day: 12 });
  assert.deepStrictEqual(eth4, { year: 2016, month: 1, day: 1 });

  // 5. toGregorian from object
  const greg1 = u.toGregorian({ year: 2016, month: 1, day: 1 });
  assert.deepStrictEqual(greg1, { year: 2023, month: 9, day: 12 });

  // 6. toGregorian from numbers
  const greg2 = u.toGregorian(2016, 1, 1);
  assert.deepStrictEqual(greg2, { year: 2023, month: 9, day: 12 });
});

test('toGregorianDate returns actual JS Date', () => {
  const jsDate = u.toGregorianDate(2017, 2, 27, 8, 30);
  assert.ok(jsDate instanceof Date);
  assert.strictEqual(jsDate.getFullYear(), 2024);
  assert.strictEqual(jsDate.getMonth() + 1, 11);
  assert.strictEqual(jsDate.getDate(), 6);
  assert.strictEqual(jsDate.getHours(), 8);
  assert.strictEqual(jsDate.getMinutes(), 30);

  // With Ethiopian 12-hour AM/PM
  const jsDateEthTime = u.toGregorianDate({
    year: 2017,
    month: 2,
    day: 27,
    hour: 2,
    minute: 30,
    ampm: 'ቀን',
  });
  assert.strictEqual(jsDateEthTime.getHours(), 8);
  assert.strictEqual(jsDateEthTime.getMinutes(), 30);
});

test('Leap Year & Pagume Transitions', () => {
  // 2015 ዓ.ም is leap (6 days of Pagume)
  assert.strictEqual(u.isEthiopianLeapYear(2015), true);
  assert.strictEqual(u.getDaysInMonth(2015, 13), 6);

  // 2016 ዓ.ም is regular (5 days)
  assert.strictEqual(u.isEthiopianLeapYear(2016), false);
  assert.strictEqual(u.getDaysInMonth(2016, 13), 5);

  // Pagume 6 in 2015 = Sep 11, 2023
  const p6 = u.toEthiopian(2023, 9, 11);
  assert.deepStrictEqual(p6, { year: 2015, month: 13, day: 6 });
  const backP6 = u.toGregorian(2015, 13, 6);
  assert.deepStrictEqual(backP6, { year: 2023, month: 9, day: 11 });

  // Meskerem 1, 2016 = Sep 12, 2023
  const m1 = u.toEthiopian(2023, 9, 12);
  assert.deepStrictEqual(m1, { year: 2016, month: 1, day: 1 });

  // Pagume 5 in 2016 = Sep 10, 2024
  const p5 = u.toEthiopian(2024, 9, 10);
  assert.deepStrictEqual(p5, { year: 2016, month: 13, day: 5 });

  // Meskerem 1, 2017 = Sep 11, 2024
  const m1_2017 = u.toEthiopian(2024, 9, 11);
  assert.deepStrictEqual(m1_2017, { year: 2017, month: 1, day: 1 });
});

test('Continuous 10,000-Day Roundtrip Consistency', () => {
  const start = new Date(1990, 0, 1);
  const current = new Date(start);
  for (let i = 0; i < 10000; i++) {
    const gy = current.getFullYear();
    const gm = current.getMonth() + 1;
    const gd = current.getDate();

    const eth = u.toEthiopian(gy, gm, gd);
    const back = u.toGregorian(eth.year, eth.month, eth.day);

    assert.strictEqual(back.year, gy);
    assert.strictEqual(back.month, gm);
    assert.strictEqual(back.day, gd);

    current.setDate(current.getDate() + 1);
  }
});

test('Day of Week & Day Names', () => {
  // 2016 Meskerem 1 (Sep 12, 2023) was Tuesday (ማክሰኞ = 2)
  const dow = u.getDayOfWeek(2016, 1, 1);
  assert.strictEqual(dow, 2);
  assert.strictEqual(u.getFirstDayOfMonth(2016, 1), 2);
  assert.strictEqual(u.getEthDayName(2016, 1, 1), 'ማክሰኞ');
  assert.strictEqual(u.getEthDayName(2016, 1, 1, { locale: 'en' }), 'Maksegno');
  assert.strictEqual(u.getEthDayName({ year: 2016, month: 1, day: 1 }, { locale: 'en', short: true }), 'Mak');
});

test('Ge\'ez Numeral Conversions', () => {
  assert.strictEqual(u.toGeez(1), '፩');
  assert.strictEqual(u.toGeez(7), '፯');
  assert.strictEqual(u.toGeez(10), '፲');
  assert.strictEqual(u.toGeez(15), '፲፭');
  assert.strictEqual(u.toGeez(27), '፳፯');
  assert.strictEqual(u.toGeez(100), '፻');
  assert.strictEqual(u.toGeez(2017), '፳፻፲፯');
  assert.strictEqual(u.toGeez(2026), '፳፻፳፮');

  assert.strictEqual(u.fromGeez('፩'), 1);
  assert.strictEqual(u.fromGeez('፳፯'), 27);
  assert.strictEqual(u.fromGeez('፻'), 100);
  assert.strictEqual(u.fromGeez('፳፻፲፯'), 2017);
});

test('Date Arithmetic & Comparisons', () => {
  const d = { year: 2017, month: 2, day: 25 };

  // addDays & subDays
  const plus5 = u.addDays(d, 5); // 25 + 5 = 30
  assert.deepStrictEqual(plus5, { year: 2017, month: 2, day: 30 });

  const plus6 = u.addDays(d, 6); // Crosses to month 3, day 1
  assert.deepStrictEqual(plus6, { year: 2017, month: 3, day: 1 });

  const minus5 = u.subDays(plus5, 5);
  assert.deepStrictEqual(minus5, d);

  // diffDays
  assert.strictEqual(u.diffDays(plus6, d), 6);
  assert.strictEqual(u.diffDays(d, plus6), -6);

  // Comparisons
  assert.strictEqual(u.compareEthDates(d, plus5), -1);
  assert.strictEqual(u.compareEthDates(plus5, d), 1);
  assert.strictEqual(u.compareEthDates(d, d), 0);
  assert.strictEqual(u.isBeforeEthDate(d, plus5), true);
  assert.strictEqual(u.isAfterEthDate(plus5, d), true);
  assert.strictEqual(u.isSameEthDate(d, { year: 2017, month: 2, day: 25 }), true);

  // addMonths & addYears
  const plus2Months = u.addMonths(d, 2);
  assert.deepStrictEqual(plus2Months, { year: 2017, month: 4, day: 25 });

  const plus1Year = u.addYears(d, 1);
  assert.deepStrictEqual(plus1Year, { year: 2018, month: 2, day: 25 });
});

test('Date Validation', () => {
  assert.strictEqual(u.isValidEthDate(2017, 1, 1), true);
  assert.strictEqual(u.isValidEthDate(2017, 1, 30), true);
  assert.strictEqual(u.isValidEthDate(2017, 1, 31), false); // max 30
  assert.strictEqual(u.isValidEthDate(2017, 14, 1), false); // max 13 months
  assert.strictEqual(u.isValidEthDate(2016, 13, 5), true);  // Pagume 5
  assert.strictEqual(u.isValidEthDate(2016, 13, 6), false); // Pagume 6 in non-leap
  assert.strictEqual(u.isValidEthDate(2015, 13, 6), true);  // Pagume 6 in leap
});

test('parseEthiopianDate', () => {
  assert.deepStrictEqual(u.parseEthiopianDate('2017-02-27'), { year: 2017, month: 2, day: 27 });
  assert.deepStrictEqual(u.parseEthiopianDate('27/02/2017'), { year: 2017, month: 2, day: 27 });
  assert.deepStrictEqual(u.parseEthiopianDate('2017/02/27'), { year: 2017, month: 2, day: 27 });
  assert.deepStrictEqual(u.parseEthiopianDate('ጥቅምት 27, 2017 ዓ.ም'), { year: 2017, month: 2, day: 27 });
  assert.deepStrictEqual(u.parseEthiopianDate('Tikimt 27 2017'), { year: 2017, month: 2, day: 27 });
  assert.deepStrictEqual(u.parseEthiopianDate('ጥቅምት ፳፯ ፳፻፲፯'), { year: 2017, month: 2, day: 27 });
  assert.strictEqual(u.parseEthiopianDate('not a date'), null);
});

test('formatEthiopian / formatEthDate', () => {
  const d = { year: 2017, month: 2, day: 27, hour: 3, minute: 30, period: 'ጠዋት', ampm: 'ቀን' };

  // Presets
  assert.strictEqual(u.formatEthiopian(d, 'iso'), '2017-02-27');
  assert.strictEqual(u.formatEthiopian(d, 'short'), '27/02/2017');
  assert.strictEqual(u.formatEthiopian(d, 'medium'), 'ጥቅምት 27, 2017');
  assert.strictEqual(u.formatEthiopian(d, 'long'), 'ጥቅምት 27, 2017 ዓ.ም');
  assert.strictEqual(u.formatEthiopian(d, 'full'), 'ረቡዕ፣ ጥቅምት 27 ቀን 2017 ዓ.ም');
  assert.strictEqual(u.formatEthiopian(d, 'geez'), 'ጥቅምት ፳፯ ቀን ፳፻፲፯ ዓ.ም');

  // English locale
  assert.strictEqual(u.formatEthiopian(d, 'long', { locale: 'en' }), 'Tikimt 27, 2017 A.M.');
  assert.strictEqual(u.formatEthiopian(d, 'full', { locale: 'en' }), 'Rebue, Tikimt 27, 2017 A.M.');

  // Custom pattern
  const custom = u.formatEthiopian(d, 'dddd [date:] MMMM D (a h:mm)');
  assert.strictEqual(custom, 'ረቡዕ date: ጥቅምት 27 (ጠዋት 3:30)');

  // Alias
  assert.strictEqual(u.formatEthDate(d, 'iso'), '2017-02-27');
});

test('Configurable getEthTimePeriod (all 8 Amharic periods)', () => {
  // Default thresholds covering all 24 hours
  assert.strictEqual(u.getEthTimePeriod(0), 'እኩለ ሌሊት'); // 12:00 AM
  assert.strictEqual(u.getEthTimePeriod(1), 'ሌሊት');       // 1:00 AM
  assert.strictEqual(u.getEthTimePeriod(3), 'ሌሊት');       // 3:00 AM
  assert.strictEqual(u.getEthTimePeriod(4), 'ሌሊት');       // 4:00 AM
  assert.strictEqual(u.getEthTimePeriod(5), 'ንጋት');       // 5:00 AM
  assert.strictEqual(u.getEthTimePeriod(6), 'ጠዋት');       // 6:00 AM
  assert.strictEqual(u.getEthTimePeriod(8), 'ጠዋት');       // 8:00 AM
  assert.strictEqual(u.getEthTimePeriod(11), 'ጠዋት');      // 11:00 AM
  assert.strictEqual(u.getEthTimePeriod(12), 'ከሰዓት');     // 12:00 PM
  assert.strictEqual(u.getEthTimePeriod(14), 'ከሰዓት');     // 2:00 PM
  assert.strictEqual(u.getEthTimePeriod(16), 'ከሰዓት');     // 4:00 PM
  assert.strictEqual(u.getEthTimePeriod(17), 'ወደ ማታ');    // 5:00 PM
  assert.strictEqual(u.getEthTimePeriod(18), 'ምሽት');      // 6:00 PM
  assert.strictEqual(u.getEthTimePeriod(19), 'ምሽት');      // 7:00 PM
  assert.strictEqual(u.getEthTimePeriod(20), 'ምሽት');      // 8:00 PM
  assert.strictEqual(u.getEthTimePeriod(21), 'ማታ');       // 9:00 PM
  assert.strictEqual(u.getEthTimePeriod(23), 'ማታ');       // 11:00 PM

  // formatEthiopian resolves true time period via getEthTimePeriod
  assert.strictEqual(u.formatEthiopian(new Date(2024, 10, 6, 0, 15), 'time'), 'እኩለ ሌሊት 6:15');
  assert.strictEqual(u.formatEthiopian(new Date(2024, 10, 6, 5, 30), 'time'), 'ንጋት 11:30');
  assert.strictEqual(u.formatEthiopian(new Date(2024, 10, 6, 14, 30), 'time'), 'ከሰዓት 8:30');
  assert.strictEqual(u.formatEthiopian(new Date(2024, 10, 6, 17, 15), 'time'), 'ወደ ማታ 11:15');
  assert.strictEqual(u.formatEthiopian(new Date(2024, 10, 6, 22, 0), 'time'), 'ማታ 4:00');

  // Custom thresholds (e.g. morning starts at 5, afternoon at 11, evening at 17, night at 21)
  const customConfig = { morningStart: 5, afternoonStart: 11, eveningStart: 17, nightStart: 21 };
  assert.strictEqual(u.getEthTimePeriod(5, customConfig), 'ጠዋት');
  assert.strictEqual(u.getEthTimePeriod(11, customConfig), 'ከሰዓት');
  assert.strictEqual(u.getEthTimePeriod(17, customConfig), 'ምሽት');
  assert.strictEqual(u.getEthTimePeriod(22, customConfig), 'ማታ');
});

test("Ge'ez numerals round-trip at every magnitude", () => {
  // Nested myriads: ፻፼ = 100 × 10000, ፼፼ = 10000²
  assert.strictEqual(u.fromGeez('፻፼'), 1000000);
  assert.strictEqual(u.fromGeez('፼፼'), 100000000);
  for (const n of [1, 9, 10, 99, 100, 101, 999, 1000, 2017, 9999, 10000, 10100, 20000, 123456, 1000000, 1234567, 100000000]) {
    assert.strictEqual(u.fromGeez(u.toGeez(n)), n, `round-trip failed for ${n}`);
  }
});

test('toEthiopian reads date-only ISO strings in local time (no UTC day shift)', () => {
  // `new Date('2023-09-12')` is UTC midnight, i.e. Sep 11 in the Americas.
  // Run with TZ=America/New_York to exercise the west-of-UTC case.
  assert.deepStrictEqual(u.toEthiopian('2023-09-12'), { year: 2016, month: 1, day: 1 });
  assert.deepStrictEqual(u.toEthiopian('2024-11-06'), { year: 2017, month: 2, day: 27 });
});

test('formatTimeOfDay writes a time without a date on both clocks', () => {
  const at = (hour, minute) => ({ hour, minute });
  assert.strictEqual(u.formatTimeOfDay(at(20, 0)), 'ምሽት 2:00');
  assert.strictEqual(u.formatTimeOfDay(at(20, 0), { locale: 'en' }), 'Evening 2:00');
  assert.strictEqual(u.formatTimeOfDay(at(6, 5)), 'ጠዋት 12:05');
  assert.strictEqual(u.formatTimeOfDay(at(0, 30)), 'እኩለ ሌሊት 6:30');
  assert.strictEqual(u.formatTimeOfDay(at(20, 0), { calendarType: 'gregorian' }), '8:00 PM');
  assert.strictEqual(u.formatTimeOfDay(at(0, 5), { calendarType: 'gregorian' }), '12:05 AM');
  assert.strictEqual(u.formatTimeOfDay(at(7, 5), { calendarType: 'gregorian', hourCycle: 24 }), '07:05');
  assert.strictEqual(u.formatTimeOfDay(new Date(2024, 10, 6, 14, 30)), 'ከሰዓት 8:30');
  assert.strictEqual(u.formatTimeOfDay('20:00'), 'ምሽት 2:00');
  assert.strictEqual(u.formatTimeOfDay(at(6, 0), { periodConfig: { morningStart: 7 } }), 'ንጋት 12:00');
  assert.strictEqual(u.formatTimeOfDay(at(24, 0)), '');
  assert.strictEqual(u.formatTimeOfDay('nope'), '');
});

test('parseTimeOfDay reads every way a time is written', () => {
  const read = (s, h, m) => assert.deepStrictEqual(u.parseTimeOfDay(s), { hour: h, minute: m }, s);
  read('20:00', 20, 0);
  read(' 7:05 ', 7, 5);
  read('8:00 PM', 20, 0);
  read('12:05 am', 0, 5);
  read('2:00 ማታ', 20, 0);
  read('ቀን 1:30', 7, 30);
  read('Day 1:30', 7, 30);
  read('late night 9:15', 3, 15);
  for (const bad of ['', '24:00', '7:60', '13:00 PM', '0:30 ማታ', '2:00 xyz', 'ምሽት 2:00 PM', '2', '20:00:00']) {
    assert.strictEqual(u.parseTimeOfDay(bad), null, bad);
  }
  // Everything formatTimeOfDay writes reads back to the same time.
  for (let hour = 0; hour < 24; hour++) {
    for (const o of [{}, { locale: 'en' }, { calendarType: 'gregorian' }, { calendarType: 'gregorian', hourCycle: 24 }]) {
      const time = { hour, minute: 45 };
      assert.deepStrictEqual(u.parseTimeOfDay(u.formatTimeOfDay(time, o)), time);
    }
  }
});
