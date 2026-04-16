export function exportData(numbers, filename, format) {
  let content = "";
  let mime = "";
  let ext = "";

  const date = new Date().toISOString().slice(0,10);

  if (format === 'csv') {
    // Google Contacts Compatible Header
    content = "Name,Given Name,Phone 1 - Type,Phone 1 - Value\n";
    content += numbers.map((n, i) => {
      const name = `${filename} ${i+1}`;
      return `${name},${name},Mobile,${n}`;
    }).join("\n");
    mime = "text/csv";
    ext = "csv";
  } 
  else if (format === 'json') {
    content = JSON.stringify(numbers.map((n, i) => ({ 
      id: i+1, 
      name: `${filename} ${i+1}`, 
      phone: n,
      scraped_date: date
    })), null, 2);
    mime = "application/json";
    ext = "json";
  }
  else if (format === 'vcf') {
    content = numbers.map((n, i) => 
      `BEGIN:VCARD\nVERSION:3.0\nFN:${filename} ${i+1}\nTEL;TYPE=CELL:${n}\nEND:VCARD`
    ).join("\n");
    mime = "text/vcard";
    ext = "vcf";
  }
  else if (format === 'xlsx') {
    // XML Spreadsheet format (Opens in Excel without warnings)
    content = `<?xml version="1.0"?>
    <?mso-application progid="Excel.Sheet"?>
    <Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
      <Worksheet ss:Name="Contacts">
        <Table>
          <Row>
            <Cell><Data ss:Type="String">Name</Data></Cell>
            <Cell><Data ss:Type="String">Phone</Data></Cell>
          </Row>
          ${numbers.map((n, i) => `
          <Row>
            <Cell><Data ss:Type="String">${filename} ${i+1}</Data></Cell>
            <Cell><Data ss:Type="String">${n}</Data></Cell>
          </Row>`).join('')}
        </Table>
      </Worksheet>
    </Workbook>`;
    mime = "application/vnd.ms-excel";
    ext = "xls"; 
  }

  // Trigger Download
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  
  chrome.downloads.download({
    url: url,
    filename: `${filename}_${date}.${ext}`,
    saveAs: true
  });
}