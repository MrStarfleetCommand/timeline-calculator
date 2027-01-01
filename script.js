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
	const date1 = formData.get('date-1');
	const date2 = formData.get('date-2');
	const plainDate1 = Temporal.PlainDate.from(date1 < date2 ? date1 : date2 || date1);
	const plainDate2 = Temporal.PlainDate.from(date1 < date2 ? date2 : date1);
	let low;
	let high;

	console.log(plainDate1);
	console.log(plainDate2);

	if (dir === 'before') {
		if (step === 'years') {
			if (qualification === 'unqualified') {
				low = subtract(plainDate1, Math.floor(diff) + 1).add({ days: 1 });
				high = subtract(plainDate2, Math.max(diff - 0.5, Math.ceil(diff) - 1, 0)).subtract({ days: 1 });
			} else if (qualification === 'approximately') {
				low = subtract(plainDate1, Math.min(diff + 0.5, Math.floor(diff) + 1)).add({ days: 1 });
				high = subtract(plainDate2, Math.max(diff - 0.5, Math.ceil(diff) - 1, 0)).subtract({ days: 1 });
			} else if (qualification === 'nearly') {
				low = subtract(plainDate1, diff).add({ days: 1 });
				high = subtract(plainDate2, Math.max(diff - 0.5, Math.ceil(diff) - 1, 0)).subtract({ days: 1 });
			} else if (qualification === 'more-than') {
				low = subtract(plainDate1, Math.floor(diff) + 1).add({ days: 1 });
				high = subtract(plainDate2, diff).subtract({ days: 1 });
			} else {
				low = subtract(plainDate1, diff);
				high = subtract(plainDate2, diff);
			}
		} else if (step === 'months' && qualification === 'unqualified') {
			low = plainDate1.subtract({ months: diff + 1 }).add( {days: 1} );
			high = plainDate2.subtract({ months: diff - 1, days: 1 });
		} else if (step === 'days') {
			low = plainDate1.subtract({ days: diff });
			high = plainDate2.subtract({ days: diff });
		}
	} else {
		if (step === 'years') {
			if (qualification === 'unqualified') {
				low = add(plainDate1, Math.max(diff - 0.5, Math.ceil(diff) - 1, 0)).add({ days: 1 });
				high = add(plainDate2, Math.floor(diff) + 1).subtract({ days: 1 });
			} else if (qualification === 'approximately') {
				low = add(plainDate1, Math.max(diff - 0.5, Math.ceil(diff) - 1, 0)).add({ days: 1 });
				high = add(plainDate2, Math.min(diff + 0.5, Math.floor(diff) + 1)).subtract({ days: 1 });
			} else if (qualification === 'nearly') {
				low = add(plainDate1, Math.max(diff - 0.5, Math.ceil(diff) - 1, 0)).add({ days: 1 });
				high = add(plainDate2, diff).subtract({ days: 1 });
			} else if (qualification === 'more-than') {
				low = add(plainDate1, diff).add({ days: 1 });
				high = add(plainDate2, Math.floor(diff) + 1).subtract({ days: 1 });
			} else {
				low = add(plainDate1, diff);
				high = add(plainDate2, diff);
			}
		} else if (step === 'months' && qualification === 'unqualified') {
			low = plainDate1.add({ months: diff - 1, days: 1 });
			high = plainDate2.add({ months: diff + 1 }).subtract( {days: 1} );
		} else if (step === 'days') {
			low = plainDate1.add({ days: diff });
			high = plainDate2.add({ days: diff });
		}
	}

	low = low.toLocaleString('en-GB', { dateStyle: 'long' });
	high = high.toLocaleString('en-GB', { dateStyle: 'long' });

	if (low === high) {
		alert(low);
	} else {
		alert(`Sometime between ${ low } and ${ high }`);
	}
});

function getDecimalPart(n) {
	return Number(`0.${ String(n).split('.')[1] || 0 }`);
}

function add(plainDate, years) {
	return plainDate.add({
		years: Math.floor(years),
		days: Math.floor(getDecimalPart(years) * plainDate.daysInYear),
	});
}

function subtract(plainDate, years) {
	return plainDate.subtract({
		years: Math.floor(years),
		days: Math.floor(getDecimalPart(years) * plainDate.daysInYear),
	});
}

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
	return plainDate.add({ days: Math.floor(getDecimalPart(yearStamp) * plainDate.daysInYear) });
}
