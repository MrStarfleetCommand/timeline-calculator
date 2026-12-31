import { mod } from '/helpers.js';

document.querySelector('#year-converter').addEventListener('submit', event => {
	event.preventDefault();
	const formData = new FormData(event.target);
	const plainDate = yearStampToPlainDate(Number(formData.get('year')));
	alert(plainDate.toLocaleString('en-GB', { dateStyle: 'long' }));
});

document.querySelector('#offset-calculator').addEventListener('submit', event => {
	event.preventDefault();
	const formData = new FormData(event.target);
	const qualification = formData.get('qualification');
	const diff = Number(formData.get('diff'));
	const step = formData.get('step');
	const dir = formData.get('dir');
	const plainDate = Temporal.PlainDate.from(formData.get('starting-point'));
	const yearStamp = plainDateToYearStamp(plainDate);
	const { year, month, day } = plainDate;
	let low;
	let high;

	console.log(qualification);
	console.log(diff);
	console.log(step);
	console.log(dir);
	console.log(plainDate);
	console.log(yearStamp);
	console.log(year);
	console.log(month);
	console.log(day);

	if (dir === 'before') {
		if (step === 'years') {
			if (qualification === 'unqualified') {
				low = yearStampToPlainDate(yearStamp - diff - 1).add({ days: 1 });
				high = yearStampToPlainDate(yearStamp - diff + 0.5);
			} else if (qualification === 'approximately') {
				low = yearStampToPlainDate(yearStamp - diff - 0.5);
				high = yearStampToPlainDate(yearStamp - diff + 0.5);
			} else if (qualification === 'nearly') {
				low = yearStampToPlainDate(yearStamp - diff).add({ days: 1 });
				high = yearStampToPlainDate(yearStamp - diff + 0.5);
			} else if (qualification === 'more-than') {
				low = yearStampToPlainDate(yearStamp - diff - 1).add({ days: 1 });
				high = yearStampToPlainDate(yearStamp - diff).subtract({ days: 1 });
			} else {
				low = yearStampToPlainDate(yearStamp - diff);
				high = low;
			}
		} else if (step === 'months' && qualification === 'unqualified') {
			low = new Temporal.PlainDate(year - Math.floor((diff - month + 12 + 1) / 12), mod(month - 1 - diff - 1, 12) + 1, day + 1);
			high = new Temporal.PlainDate(year - Math.floor((diff - month + 12 - 1) / 12), mod(month - 1 - diff + 1, 12) + 1, day - 1);
		} else if (step === 'days') {
			low = plainDate.subtract({ days: diff });
			high = low;
		}
	} else {
		if (step === 'years') {
			if (qualification === 'unqualified') {
				low = yearStampToPlainDate(yearStamp + diff - 0.5);
				high = yearStampToPlainDate(yearStamp + diff + 1).subtract({ days: 1 });
			} else if (qualification === 'approximately') {
				low = yearStampToPlainDate(yearStamp + diff - 0.5);
				high = yearStampToPlainDate(yearStamp + diff + 0.5);
			} else if (qualification === 'nearly') {
				low = yearStampToPlainDate(yearStamp + diff - 0.5);
				high = yearStampToPlainDate(yearStamp + diff).subtract({ days: 1 });
			} else if (qualification === 'more-than') {
				low = yearStampToPlainDate(yearStamp + diff).add({ days: 1 });
				high = yearStampToPlainDate(yearStamp + diff + 1).subtract({ days: 1 });
			} else {
				low = yearStampToPlainDate(yearStamp + diff);
				high = low;
			}
		} else if (step === 'months' && qualification === 'unqualified') {
			low = new Temporal.PlainDate(year + Math.floor((diff + month - 1 - 1) / 12), mod(month - 1 + diff - 1, 12) + 1, day + 1);
			high = new Temporal.PlainDate(year + Math.floor((diff + month - 1 + 1) / 12), mod(month - 1 + diff + 1, 12) + 1, day - 1);
		} else if (step === 'days') {
			low = plainDate.add({ days: diff });
			high = low;
		}
	}

	if (low) {
		low = low.toLocaleString('en-GB', { dateStyle: 'long' });
		high = high.toLocaleString('en-GB', { dateStyle: 'long' });
		alert(`Sometime between ${ low } and ${ high }`);
	}
});

function plainDateToYearStamp(plainDate) {
	if (!(plainDate instanceof Temporal.PlainDate)) {
		throw new TypeError(`plainDateToYearStamp: plainDate should be an instance of Temporal.PlainDate.`);
	}
	if (plainDate.year < 1) {
		throw new RangeError('plainDateToYearStamp: plainDate.year should not be less than 1.');
	}
	return plainDate.year + ((plainDate.dayOfYear - 1) / plainDate.daysInYear);
}

function yearStampToPlainDate(yearStamp) {
	if (typeof yearStamp !== 'number') {
		throw new TypeError('yearStampToPlainDate: yearStamp should be a number.');
	}
	if (yearStamp < 1 || !Number.isFinite(yearStamp)) {
		throw new RangeError('yearStampToPlainDate: yearStamp should be a finite number not less than 1.');
	}
	yearStamp = Math.ceil(yearStamp * 1000) / 1000;
	const plainDate = new Temporal.PlainDate(Math.floor(yearStamp), 1, 1);
	return plainDate.add({ days: Math.floor(`0.${ String(yearStamp).split('.')[1] || 0 }` * plainDate.daysInYear) });
}

export { plainDateToYearStamp, yearStampToPlainDate };
