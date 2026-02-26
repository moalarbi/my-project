/* ═══════════════════════════════════════════════════════════════════
   Golf Studio - Invoice Scripts
   ═══════════════════════════════════════════════════════════════════ */

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    generateQRCode();
});

/* ═══════════════════════════════════════════════════════════════════
   Generate QR Code
   ═══════════════════════════════════════════════════════════════════ */
function generateQRCode() {
    const qrContainer = document.getElementById('qrcode');
    
    // Clear existing QR code
    qrContainer.innerHTML = '';
    
    // Get current page URL
    const currentUrl = window.location.href;
    
    // Generate QR code
    new QRCode(qrContainer, {
        text: currentUrl,
        width: 70,
        height: 70,
        colorDark: '#0f5c3b',
        colorLight: '#ffffff',
        correctLevel: QRCode.CorrectLevel.M
    });
}

/* ═══════════════════════════════════════════════════════════════════
   Print Document
   ═══════════════════════════════════════════════════════════════════ */
function printDocument() {
    window.print();
}

/* ═══════════════════════════════════════════════════════════════════
   Generate PDF
   ═══════════════════════════════════════════════════════════════════ */
async function generatePDF() {
    const documentCard = document.getElementById('document-card');
    const btn = event.target.closest('.btn');
    
    // Show loading state
    const originalText = btn.innerHTML;
    btn.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10" stroke-dasharray="60" stroke-dashoffset="20">
                <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="1s" repeatCount="indefinite"/>
            </circle>
        </svg>
        جاري التحميل...
    `;
    btn.disabled = true;
    
    try {
        // Wait for fonts to load
        await document.fonts.ready;
        
        // Capture the document card
        const canvas = await html2canvas(documentCard, {
            scale: 2,
            useCORS: true,
            allowTaint: true,
            backgroundColor: '#ffffff',
            logging: false,
            windowWidth: documentCard.scrollWidth,
            windowHeight: documentCard.scrollHeight
        });
        
        // Calculate PDF dimensions
        const imgData = canvas.toDataURL('image/png');
        const imgWidth = 210; // A4 width in mm
        const pageHeight = 297; // A4 height in mm
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        
        // Create PDF
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF('p', 'mm', 'a4');
        
        let heightLeft = imgHeight;
        let position = 0;
        
        // Add first page
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
        
        // Add additional pages if needed
        while (heightLeft > 0) {
            position = heightLeft - imgHeight;
            pdf.addPage();
            pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
            heightLeft -= pageHeight;
        }
        
        // Save PDF
        const invoiceNumber = document.getElementById('invoice-number').textContent;
        pdf.save(`Golf-Studio-Invoice-${invoiceNumber}.pdf`);
        
    } catch (error) {
        console.error('Error generating PDF:', error);
        showToast('حدث خطأ أثناء إنشاء PDF', true);
    } finally {
        // Restore button state
        btn.innerHTML = originalText;
        btn.disabled = false;
    }
}

/* ═══════════════════════════════════════════════════════════════════
   Copy Invoice Number
   ═══════════════════════════════════════════════════════════════════ */
async function copyInvoiceNumber() {
    const invoiceNumber = document.getElementById('invoice-number').textContent;
    
    try {
        await navigator.clipboard.writeText(invoiceNumber);
        showToast('تم نسخ رقم الفاتورة');
    } catch (error) {
        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = invoiceNumber;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        document.body.appendChild(textArea);
        textArea.select();
        
        try {
            document.execCommand('copy');
            showToast('تم نسخ رقم الفاتورة');
        } catch (err) {
            showToast('فشل النسخ', true);
        }
        
        document.body.removeChild(textArea);
    }
}

/* ═══════════════════════════════════════════════════════════════════
   Show Toast Notification
   ═══════════════════════════════════════════════════════════════════ */
function showToast(message, isError = false) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    
    if (isError) {
        toast.style.background = '#dc3545';
    } else {
        toast.style.background = '#0f5c3b';
    }
    
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 2500);
}

/* ═══════════════════════════════════════════════════════════════════
   Handle Window Resize for QR Code
   ═══════════════════════════════════════════════════════════════════ */
let resizeTimer;
window.addEventListener('resize', function() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function() {
        generateQRCode();
    }, 250);
});
