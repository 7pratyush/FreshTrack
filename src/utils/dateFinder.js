import { parse, add, format, isValid } from 'date-fns';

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


  const durationPattern = /\b(\d+)\s*(MONTH|YEAR|YR|DAY)/i;

  const expKeywords = ['EXPIRY DATE', 'EXP', 'BB', 'BEST BEFORE', 'USE BY', 'E/D', 'END', 'SHELF LIFE'];
  const mfgKeywords = ['MFG', 'MFD', 'PROD', 'PKD', 'MANUFACTURE', 'MANUFACTURE DATE'];

  let manufactureDate = null;
  let durationFound = null;

  for (let i = 0; i < allLines.length; i++) {
    const line = allLines[i];
    const previousLine = i > 0 ? allLines[i - 1] : "";
    const allMatchesInLine = [...line.matchAll(datePatterns)];
    
    for (const match of allMatchesInLine) {
      const foundDateObj = parseDateString(match[0]);
      if (foundDateObj) {
        if (expKeywords.some(k => line.includes(k) || previousLine.includes(k))) {
          console.log("Found Explicit Expiry:", format(foundDateObj, 'dd/MM/yyyy'));
          return "EXP: " + format(foundDateObj, 'dd/MM/yyyy');
        }

        if (mfgKeywords.some(k => line.includes(k) || previousLine.includes(k))) {
          manufactureDate = foundDateObj;
        }
      }
    }

    const durationMatch = line.match(durationPattern);
    if (durationMatch) {
      if (line.includes("BEFORE") || line.includes("LIFE") || line.includes("FROM")) {
        durationFound = {
          value: parseInt(durationMatch[1]),
          unit: durationMatch[2].startsWith('Y') ? 'years' : (durationMatch[2].startsWith('D') ? 'days' : 'months')
        };
      }
    }
  }

  if (manufactureDate && durationFound) {
    console.log("Calculating Expiry from MFG Date and Duration:", format(manufactureDate, 'dd/MM/yyyy'), durationFound);
    const calculateExpiry = add(manufactureDate, {
      months: durationFound.unit === 'months' ? durationFound.value : 0,
      years: durationFound.unit === 'years' ? durationFound.value : 0,
      days: durationFound.unit === 'days' ? durationFound.value : 0,
    });
    
    return "EXP: " + format(calculateExpiry, 'dd/MM/yyyy');
  }

  if (manufactureDate) {
    return "MFG: " + format(manufactureDate, 'dd/MM/yyyy');
  }


  for (const line of allLines) {
    const dateMatch = line.match(datePatterns);
    if (dateMatch) {
      const fallbackDate = parseDateString(dateMatch[0]);
      if (fallbackDate) {
        console.log("Fallback Date Found:", format(fallbackDate, 'dd/MM/yyyy'));
        return format(fallbackDate, 'dd/MM/yyyy');
      }
    }
  }
  return null;
};