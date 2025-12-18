import { parse, add, format, isValid, isAfter, isFuture } from 'date-fns';

const parseDateString = (dateStr) => {
  const cleanStr = dateStr.replace(/[-.,]/g, '/').replace(/\s+/g, '/').toUpperCase();

  const dateFormats = [
    'dd/MM/yyyy',       
    'd/M/yyyy',        
    'dd/MM/yy',         
    'd/M/yy',          

    'yyyy/MM/dd',       
    'yyyy/M/d',         

    'dd/MMM/yyyy',      
    'd/MMM/yyyy',       
    'dd/MMM/yy',        
    'd/MMM/yy',
    
    'MMM/yyyy',         
    'MMM/yy',          

    'yyyy/MMM/dd'
  ];

  for (const fmt of dateFormats) {
    const parsedDate = parse(cleanStr, fmt, new Date());

    if (isValid(parsedDate) && parsedDate.getFullYear() >= 2000 && parsedDate.getFullYear() <= 2050) {
      return parsedDate;
    }
  }
  return null;
};

export const findDateInText = (azureResult) => {
  if (!azureResult || !azureResult.readResults) {
    return null;
  }

  const allLines = [];
  azureResult.readResults.forEach(page => {
    page.lines.forEach(line => {
      allLines.push(line.text.toUpperCase());
    });
  });

  console.log("Extracted Text Lines:", allLines);

  const datePatterns = new RegExp(
  [
    // DD/MM/YYYY, DD-MM-YYYY, DD.MM.YYYY, DD/MM/YY, etc.
    '\\b(0?[1-9]|[12][0-9]|3[01])[-/.](0?[1-9]|1[012])[-/.]((19|20)\\d\\d|\\d{2})\\b',

    // YYYY/MM/DD, YYYY-MM-DD, YYYY.MM.DD
    '\\b(19|20)\\d\\d[-/.](0?[1-9]|1[012])[-/.](0?[1-9]|[12][0-9]|3[01])\\b',

    // DD MMM YYYY / DD-MMM-YY / etc.
    '\\b(0?[1-9]|[12][0-9]|3[01])[-\\s/.,]+(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)[a-z]*[-\\s/.,]+((19|20)\\d\\d|\\d{2})\\b',

    // MMM DD YYYY / MMM-DD-YY / etc.
    '\\b(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)[a-z]*[-\\s/.,]+(0?[1-9]|[12][0-9]|3[01])[-\\s/.,]+((19|20)\\d\\d|\\d{2})\\b',

    // MMM YYYY / MMM YY
    '\\b(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)[a-z]*[-\\s/.,]+((19|20)\\d\\d|\\d{2})\\b',

    // YYYY MMM DD
    '\\b(19|20)\\d\\d[-\\s/.,]+(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)[a-z]*[-\\s/.,]+(0?[1-9]|[12][0-9]|3[01])\\b'
  ].join('|'),
  'ig'
);

  const expKeywords = ['EXPIRY DATE', 'EXP', 'BB', 'BEST BEFORE', 'USE BY', 'E/D', 'END', 'SHELF LIFE'];
  const mfgKeywords = ['MFG', 'MFD', 'PROD', 'PKD', 'MANUFACTURE', 'MANUFACTURE DATE'];

  let foundDates = [];
  let durationFound = null;

  for (let i = 0; i < allLines.length; i++) {
    const line = allLines[i];
    const previousLine = i > 0 ? allLines[i - 1] : "";

    const durationMatch = line.match(/\b(\d+)\s*(MONTH|YEAR|YR|DAY)/i);
    if (durationMatch) {
      if (line.includes("BEFORE") || line.includes("LIFE") || line.includes("FROM")) {
        durationFound = {
          value: parseInt(durationMatch[1]),
          unit: durationMatch[2].startsWith('Y') ? 'years' : (durationMatch[2].startsWith('D') ? 'days' : 'months')
        };
      }
    }

    const matches = [...line.matchAll(datePatterns)];
    for (const match of matches) {
      const foundDateObj = parseDateString(match[0]);
      if (foundDateObj) {
        let type = 'unknown'
        if (expKeywords.some(k => line.includes(k) || previousLine.includes(k))) {
          type = 'exp';
        } else if (mfgKeywords.some(k => line.includes(k) || previousLine.includes(k))) {
          type = 'mfg';
        }

        foundDates.push({ date: foundDateObj, type: type, originalString: match[0] });
      }
    }
  }

  console.log("Found Dates:", foundDates);

  const explicitExpiry = foundDates.find(d => d.type === 'exp' && (isFuture(d.date) || isAfter(d.date, new Date())));
  if (explicitExpiry) {
    console.log("Explicit Expiry Date Found:", format(explicitExpiry.date, 'dd/MM/yyyy'));
    return format(explicitExpiry.date, 'dd/MM/yyyy');
  }
  
  if (foundDates.length >= 2) {
    foundDates.sort((a, b) => a.date - b.date);
    const mfgDate = foundDates[0];
    const expDate = foundDates[foundDates.length - 1];

    return format(expDate.date, 'dd/MM/yyyy');
  }

  if (foundDates.length === 1) {
    const candidate = foundDates[0];

    if (isFuture(candidate.date)) {
      console.log("Single future date found.");
      return format(candidate.date, 'dd/MM/yyyy');
    }

    if (!isFuture(candidate.date) && durationFound) {
      console.log("Calculating expiry from manufacturing date and duration.");
      const calculatedExp = add(candidate.date, {
        years: durationFound.unit === 'years' ? durationFound.value : 0,
        months: durationFound.unit === 'months' ? durationFound.value : 0,
        days: durationFound.unit === 'days' ? durationFound.value : 0,
      });

      return format(calculatedExp, 'dd/MM/yyyy');
    }

    return "MFG: " + format(candidate.date, 'dd/MM/yyyy');
  }
  
  return null;
};