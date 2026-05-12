/* ===================================
   RASOI BHANDAR - PDF GENERATOR
   Pure JavaScript PDF Generation
   No External Dependencies
   =================================== */

const PDFGenerator = {
    // PDF Configuration
    pageWidth: 595.28,  // A4 width in points (210mm)
    pageHeight: 841.89, // A4 height in points (297mm)
    margin: 40,
    lineHeight: 20,
    
    // Colors (matching app theme)
    colors: {
        primary: '#FF6B35',
        secondary: '#004E89',
        text: '#2C2C2C',
        textLight: '#666666',
        border: '#E0E0E0'
    },

    // Generate PDF from grocery list
    generateGroceryListPDF(items, filename = 'grocery-list.pdf') {
        // Group items by category
        const groupedItems = this.groupByCategory(items);
        
        // Create PDF document
        const doc = this.createDocument();
        
        // Add header
        this.addHeader(doc);
        
        // Add date
        this.addDate(doc);
        
        // Add items by category
        let yPosition = 180;
        
        for (const [category, categoryItems] of Object.entries(groupedItems)) {
            // Check if we need a new page
            if (yPosition > this.pageHeight - 150) {
                this.addPage(doc);
                yPosition = this.margin + 40;
            }
            
            // Add category header
            yPosition = this.addCategoryHeader(doc, category, yPosition);
            
            // Add items in category
            for (const item of categoryItems) {
                // Check if we need a new page
                if (yPosition > this.pageHeight - 100) {
                    this.addPage(doc);
                    yPosition = this.margin + 40;
                }
                
                yPosition = this.addItem(doc, item, yPosition);
            }
            
            // Add spacing after category
            yPosition += 20;
        }
        
        // Add footer
        this.addFooter(doc);
        
        // Download PDF
        this.downloadPDF(doc, filename);
    },

    // Create basic PDF document structure
    createDocument() {
        return {
            pages: [],
            currentPage: 0,
            content: []
        };
    },

    // Add a new page
    addPage(doc) {
        doc.pages.push({
            width: this.pageWidth,
            height: this.pageHeight,
            content: []
        });
        doc.currentPage++;
    },

    // Group items by category
    groupByCategory(items) {
        const grouped = {};
        
        items.forEach(item => {
            const category = item.category || 'Other';
            if (!grouped[category]) {
                grouped[category] = [];
            }
            grouped[category].push(item);
        });
        
        return grouped;
    },

    // Add header to PDF
    addHeader(doc) {
        doc.content.push({
            type: 'text',
            text: '🛒 Rasoi Bhandar',
            x: this.margin,
            y: this.margin + 20,
            fontSize: 24,
            fontWeight: 'bold',
            color: this.colors.primary
        });
        
        doc.content.push({
            type: 'text',
            text: 'Grocery Shopping List',
            x: this.margin,
            y: this.margin + 50,
            fontSize: 16,
            color: this.colors.text
        });
        
        // Divider line
        doc.content.push({
            type: 'line',
            x1: this.margin,
            y1: this.margin + 70,
            x2: this.pageWidth - this.margin,
            y2: this.margin + 70,
            color: this.colors.primary,
            width: 2
        });
    },

    // Add date to PDF
    addDate(doc) {
        const date = new Date();
        const dateString = date.toLocaleDateString('en-IN', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        
        doc.content.push({
            type: 'text',
            text: `Date: ${dateString}`,
            x: this.margin,
            y: this.margin + 90,
            fontSize: 10,
            color: this.colors.textLight
        });
    },

    // Add category header
    addCategoryHeader(doc, category, yPosition) {
        doc.content.push({
            type: 'rect',
            x: this.margin,
            y: yPosition - 5,
            width: this.pageWidth - (this.margin * 2),
            height: 30,
            fillColor: this.colors.primary,
            opacity: 0.1
        });
        
        doc.content.push({
            type: 'text',
            text: category,
            x: this.margin + 10,
            y: yPosition + 10,
            fontSize: 14,
            fontWeight: 'bold',
            color: this.colors.primary
        });
        
        return yPosition + 40;
    },

    // Add item to PDF
    addItem(doc, item, yPosition) {
        // Checkbox
        doc.content.push({
            type: 'rect',
            x: this.margin + 10,
            y: yPosition - 2,
            width: 12,
            height: 12,
            strokeColor: this.colors.border,
            fillColor: '#FFFFFF'
        });
        
        // Item name
        doc.content.push({
            type: 'text',
            text: item.name,
            x: this.margin + 30,
            y: yPosition + 5,
            fontSize: 11,
            color: this.colors.text
        });
        
        // Quantity info
        const quantityText = this.formatQuantity(item);
        doc.content.push({
            type: 'text',
            text: quantityText,
            x: this.pageWidth - this.margin - 120,
            y: yPosition + 5,
            fontSize: 10,
            color: this.colors.textLight
        });
        
        // Divider line
        doc.content.push({
            type: 'line',
            x1: this.margin + 10,
            y1: yPosition + 18,
            x2: this.pageWidth - this.margin - 10,
            y2: yPosition + 18,
            color: this.colors.border,
            width: 0.5
        });
        
        return yPosition + 25;
    },

    // Format quantity for display
    formatQuantity(item) {
        const parts = [];
        
        if (item.weight && item.weight > 0) {
            parts.push(`${item.weight} kg/L`);
        }
        
        if (item.units && item.units > 0) {
            parts.push(`${item.units} pcs`);
        }
        
        return parts.join(' + ') || 'As needed';
    },

    // Add footer
    addFooter(doc) {
        const footerY = this.pageHeight - this.margin + 10;
        
        doc.content.push({
            type: 'text',
            text: 'Generated by Rasoi Bhandar PWA',
            x: this.margin,
            y: footerY,
            fontSize: 8,
            color: this.colors.textLight
        });
        
        doc.content.push({
            type: 'text',
            text: `Total Items: ${doc.content.filter(c => c.type === 'rect' && c.width === 12).length}`,
            x: this.pageWidth - this.margin - 80,
            y: footerY,
            fontSize: 8,
            color: this.colors.textLight
        });
    },

    // Download PDF (using browser print)
    downloadPDF(doc, filename) {
        // Create a printable HTML version
        const html = this.convertToHTML(doc);
        
        // Create hidden iframe for printing
        const iframe = document.createElement('iframe');
        iframe.style.display = 'none';
        document.body.appendChild(iframe);
        
        const iframeDoc = iframe.contentWindow.document;
        iframeDoc.open();
        iframeDoc.write(html);
        iframeDoc.close();
        
        // Wait for content to load, then print
        setTimeout(() => {
            iframe.contentWindow.focus();
            iframe.contentWindow.print();
            
            // Remove iframe after printing
            setTimeout(() => {
                document.body.removeChild(iframe);
            }, 1000);
        }, 250);
    },

    // Convert PDF document to HTML for printing
    convertToHTML(doc) {
        let html = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Grocery List</title>
    <style>
        @page {
            size: A4;
            margin: 0;
        }
        
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            margin: 0;
            padding: 40px;
            font-size: 11pt;
            line-height: 1.6;
        }
        
        .header {
            margin-bottom: 30px;
            border-bottom: 3px solid #FF6B35;
            padding-bottom: 20px;
        }
        
        .header h1 {
            color: #FF6B35;
            font-size: 28pt;
            margin: 0 0 10px 0;
        }
        
        .header h2 {
            color: #2C2C2C;
            font-size: 16pt;
            font-weight: normal;
            margin: 0 0 10px 0;
        }
        
        .date {
            color: #666666;
            font-size: 10pt;
            margin-top: 10px;
        }
        
        .category {
            background: rgba(255, 107, 53, 0.1);
            padding: 10px 15px;
            margin: 30px 0 15px 0;
            border-radius: 8px;
        }
        
        .category h3 {
            color: #FF6B35;
            font-size: 14pt;
            margin: 0;
        }
        
        .item {
            display: flex;
            justify-content: space-between;
            padding: 8px 10px;
            border-bottom: 1px solid #E0E0E0;
            align-items: center;
        }
        
        .item-left {
            display: flex;
            align-items: center;
            gap: 15px;
        }
        
        .checkbox {
            width: 16px;
            height: 16px;
            border: 1px solid #999;
            display: inline-block;
            flex-shrink: 0;
        }
        
        .item-name {
            color: #2C2C2C;
        }
        
        .item-quantity {
            color: #666666;
            font-size: 10pt;
        }
        
        .footer {
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #E0E0E0;
            display: flex;
            justify-content: space-between;
            font-size: 9pt;
            color: #999;
        }
        
        @media print {
            body {
                print-color-adjust: exact;
                -webkit-print-color-adjust: exact;
            }
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>🛒 Rasoi Bhandar</h1>
        <h2>Grocery Shopping List</h2>
        <div class="date">Date: ${new Date().toLocaleDateString('en-IN', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        })}</div>
    </div>
`;

        // Group items by category
        const items = [];
        doc.content.forEach(item => {
            if (item.type === 'text' && item.fontSize === 11) {
                items.push({
                    name: item.text,
                    quantity: ''
                });
            } else if (item.type === 'text' && item.fontSize === 10 && item.x > 400) {
                if (items.length > 0) {
                    items[items.length - 1].quantity = item.text;
                }
            }
        });

        // Extract categories and items
        let currentCategory = '';
        let categoryItems = [];
        
        doc.content.forEach(item => {
            if (item.type === 'text' && item.fontSize === 14 && item.fontWeight === 'bold') {
                if (currentCategory && categoryItems.length > 0) {
                    html += this.renderCategoryHTML(currentCategory, categoryItems);
                    categoryItems = [];
                }
                currentCategory = item.text;
            } else if (item.type === 'text' && item.fontSize === 11) {
                const quantity = doc.content.find(c => 
                    c.type === 'text' && 
                    c.fontSize === 10 && 
                    c.y === item.y && 
                    c.x > 400
                );
                categoryItems.push({
                    name: item.text,
                    quantity: quantity ? quantity.text : ''
                });
            }
        });
        
        // Add last category
        if (currentCategory && categoryItems.length > 0) {
            html += this.renderCategoryHTML(currentCategory, categoryItems);
        }

        // Add footer
        const totalItems = items.length;
        html += `
    <div class="footer">
        <span>Generated by Rasoi Bhandar PWA</span>
        <span>Total Items: ${totalItems}</span>
    </div>
</body>
</html>`;

        return html;
    },

    // Render category HTML
    renderCategoryHTML(category, items) {
        let html = `
    <div class="category">
        <h3>${category}</h3>
    </div>
`;

        items.forEach(item => {
            html += `
    <div class="item">
        <div class="item-left">
            <span class="checkbox"></span>
            <span class="item-name">${item.name}</span>
        </div>
        <span class="item-quantity">${item.quantity}</span>
    </div>
`;
        });

        return html;
    },

    // Export as CSV
    exportToCSV(items, filename = 'grocery-list.csv') {
        // CSV Header
        let csv = 'Category,Item Name,Weight/Volume (kg/L),Units (pcs)\n';
        
        // Sort by category
        const sortedItems = [...items].sort((a, b) => 
            a.category.localeCompare(b.category)
        );
        
        // Add items
        sortedItems.forEach(item => {
            const weight = item.weight || 0;
            const units = item.units || 0;
            csv += `"${item.category}","${item.name}",${weight},${units}\n`;
        });
        
        // Create blob and download
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.display = 'none';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PDFGenerator;
}