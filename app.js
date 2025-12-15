// ============================================
// INDENT ORDER TRACKER - Main Application
// ============================================

// Global State
let allOrders = [];
let filteredOrders = [];
let currentPage = 1;
let itemsPerPage = 20;
let sortColumn = null;
let sortDirection = 'asc';
let currentView = 'admin';
let selectedSales = '';
let currentEditingId = null;
let excelData = null;

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', async () => {
    console.log('Application initializing...');

    // Check Supabase configuration
    if (!SUPABASE_URL || SUPABASE_URL.includes('YOUR_')) {
        showToast('error', 'Configuration Error', 'Please configure Supabase credentials in config.js. See SUPABASE_SETUP.md for instructions.');
        return;
    }

    // Initialize event listeners
    initializeEventListeners();

    // Load data
    await loadOrders();

    // Initial render
    renderDashboard();

    console.log('Application initialized successfully');
});

// ============================================
// EVENT LISTENERS
// ============================================

function initializeEventListeners() {
    // View selector
    document.getElementById('viewSelector').addEventListener('change', handleViewChange);
    document.getElementById('salesFilter').addEventListener('change', handleSalesFilterChange);

    // Theme toggle
    document.getElementById('themeToggle').addEventListener('click', toggleTheme);

    // Buttons
    document.getElementById('btnAddOrder').addEventListener('click', () => openOrderModal());
    document.getElementById('btnUploadExcel').addEventListener('click', () => openUploadModal());
    document.getElementById('btnExportExcel').addEventListener('click', exportToExcel);

    // Search and filters
    document.getElementById('searchInput').addEventListener('input', debounce(handleSearch, 300));
    document.getElementById('filterStatus').addEventListener('change', handleFilterChange);
    document.getElementById('filterWarning').addEventListener('change', handleFilterChange);
    document.getElementById('itemsPerPage').addEventListener('change', handleItemsPerPageChange);

    // Pagination
    document.getElementById('btnFirstPage').addEventListener('click', () => goToPage(1));
    document.getElementById('btnPrevPage').addEventListener('click', () => goToPage(currentPage - 1));
    document.getElementById('btnNextPage').addEventListener('click', () => goToPage(currentPage + 1));
    document.getElementById('btnLastPage').addEventListener('click', () => goToPage(getTotalPages()));

    // Order Modal
    document.getElementById('closeOrderModal').addEventListener('click', closeOrderModal);
    document.getElementById('cancelOrderForm').addEventListener('click', closeOrderModal);
    document.getElementById('saveOrderForm').addEventListener('click', handleSaveOrder);

    // Upload Modal
    document.getElementById('closeUploadModal').addEventListener('click', closeUploadModal);
    document.getElementById('cancelUpload').addEventListener('click', closeUploadModal);
    document.getElementById('excelFileInput').addEventListener('change', handleFileSelect);
    document.getElementById('confirmUpload').addEventListener('click', handleUploadConfirm);

    // View Modal
    document.getElementById('closeViewModal').addEventListener('click', closeViewModal);
    document.getElementById('closeViewModalBtn').addEventListener('click', closeViewModal);
    document.getElementById('editFromView').addEventListener('click', handleEditFromView);

    // Table sorting
    document.querySelectorAll('.table th.sortable').forEach(th => {
        th.addEventListener('click', () => handleSort(th.dataset.sort));
    });

    // Close modals on overlay click
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                overlay.classList.remove('active');
            }
        });
    });
}

// ============================================
// DATA MANAGEMENT
// ============================================

async function loadOrders() {
    showLoading(true);

    try {
        const { data, error } = await supabase
            .from(ORDERS_TABLE)
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;

        allOrders = data || [];
        filteredOrders = [...allOrders];

        // Populate sales filter dropdown
        populateSalesFilter();

        console.log(`Loaded ${allOrders.length} orders`);
    } catch (error) {
        console.error('Error loading orders:', error);
        showToast('error', 'Load Error', error.message);
    } finally {
        showLoading(false);
    }
}

async function saveOrder(orderData) {
    showLoading(true);

    try {
        if (currentEditingId) {
            // Update existing order
            const { data, error } = await supabase
                .from(ORDERS_TABLE)
                .update(orderData)
                .eq('id', currentEditingId)
                .select();

            if (error) throw error;

            showToast('success', 'Success', 'Order updated successfully!');
        } else {
            // Insert new order
            const { data, error } = await supabase
                .from(ORDERS_TABLE)
                .insert([orderData])
                .select();

            if (error) throw error;

            showToast('success', 'Success', 'Order added successfully!');
        }

        // Reload data
        await loadOrders();
        renderDashboard();
        closeOrderModal();
    } catch (error) {
        console.error('Error saving order:', error);
        showToast('error', 'Save Error', error.message);
    } finally {
        showLoading(false);
    }
}

async function deleteOrder(orderId) {
    if (!confirm('Are you sure you want to delete this order?')) return;

    showLoading(true);

    try {
        const { error } = await supabase
            .from(ORDERS_TABLE)
            .delete()
            .eq('id', orderId);

        if (error) throw error;

        showToast('success', 'Deleted', 'Order deleted successfully!');

        // Reload data
        await loadOrders();
        renderDashboard();
    } catch (error) {
        console.error('Error deleting order:', error);
        showToast('error', 'Delete Error', error.message);
    } finally {
        showLoading(false);
    }
}

async function bulkInsertOrders(orders) {
    showLoading(true);

    try {
        const { data, error } = await supabase
            .from(ORDERS_TABLE)
            .insert(orders)
            .select();

        if (error) throw error;

        showToast('success', 'Import Success', `Successfully imported ${orders.length} orders!`);

        // Reload data
        await loadOrders();
        renderDashboard();
        closeUploadModal();
    } catch (error) {
        console.error('Error bulk inserting orders:', error);
        showToast('error', 'Import Error', error.message);
    } finally {
        showLoading(false);
    }
}

// ============================================
// RENDERING
// ============================================

function renderDashboard() {
    renderSummaryCards();
    renderTable();
    renderPagination();
}

function renderSummaryCards() {
    const orders = currentView === 'sales' && selectedSales
        ? filteredOrders.filter(o => o.sales_pic === selectedSales)
        : filteredOrders;

    const total = orders.length;
    const inProduction = orders.filter(o => calculateProductionStatus(o) === 'On Going').length;
    const completed = orders.filter(o => calculateProductionStatus(o) === 'Done').length;
    const warned = orders.filter(o => calculateWarnings(o).length > 0).length;

    document.getElementById('totalOrders').textContent = total;
    document.getElementById('inProductionOrders').textContent = inProduction;
    document.getElementById('completedOrders').textContent = completed;
    document.getElementById('warningOrders').textContent = warned;
}

function renderTable() {
    const tbody = document.getElementById('ordersTableBody');
    tbody.innerHTML = '';

    // Apply filters
    let orders = applyFilters();

    // Apply sorting
    if (sortColumn) {
        orders = sortOrders(orders);
    }

    // Pagination
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    const paginatedOrders = orders.slice(start, end);

    if (paginatedOrders.length === 0) {
        tbody.innerHTML = `
      <tr class="no-data">
        <td colspan="8">
          <div style="padding: 2rem;">
            <div style="font-size: 3rem; margin-bottom: 1rem;">📭</div>
            <div>No orders found matching your filters.</div>
          </div>
        </td>
      </tr>
    `;
        return;
    }

    paginatedOrders.forEach(order => {
        const tr = createOrderRow(order);
        tbody.appendChild(tr);
    });
}

function createOrderRow(order) {
    const tr = document.createElement('tr');

    const status = calculateProductionStatus(order);
    const warnings = calculateWarnings(order);
    const daysSince = calculateDaysSinceProcessed(order);

    tr.innerHTML = `
    <td><strong>${escapeHtml(order.customer_name || '-')}</strong></td>
    <td>${escapeHtml(order.sales_pic || '-')}</td>
    <td><code>${escapeHtml(order.po_number || '-')}</code></td>
    <td>${formatDate(order.po_date)}</td>
    <td>${renderStatusBadge(status)}</td>
    <td>${daysSince !== null ? `${daysSince} days` : '-'}</td>
    <td>${renderWarnings(warnings)}</td>
    <td>
      <div class="flex gap-sm">
        <button class="btn btn-sm btn-secondary" onclick="viewOrder('${order.id}')">👁️</button>
        <button class="btn btn-sm btn-primary" onclick="editOrder('${order.id}')">✏️</button>
        <button class="btn btn-sm btn-error" onclick="deleteOrder('${order.id}')">🗑️</button>
      </div>
    </td>
  `;

    return tr;
}

function renderStatusBadge(status) {
    if (status === 'Done') {
        return '<span class="badge badge-success"><span class="status-dot success"></span>Done</span>';
    } else {
        return '<span class="badge badge-warning"><span class="status-dot warning"></span>On Going</span>';
    }
}

function renderWarnings(warnings) {
    if (warnings.length === 0) {
        return '<span class="badge badge-neutral">✓ OK</span>';
    }

    return warnings.map(w => {
        if (w.level === 'critical') {
            return `<span class="badge badge-error">⚠️ ${w.message}</span>`;
        } else {
            return `<span class="badge badge-warning">⚠️ ${w.message}</span>`;
        }
    }).join(' ');
}

function renderPagination() {
    const totalPages = getTotalPages();
    const paginationInfo = document.getElementById('paginationInfo');
    paginationInfo.textContent = `Page ${currentPage} of ${totalPages}`;

    document.getElementById('btnFirstPage').disabled = currentPage === 1;
    document.getElementById('btnPrevPage').disabled = currentPage === 1;
    document.getElementById('btnNextPage').disabled = currentPage === totalPages;
    document.getElementById('btnLastPage').disabled = currentPage === totalPages;
}

// ============================================
// CALCULATIONS
// ============================================

function calculateProductionStatus(order) {
    return order.actual_production_date ? 'Done' : 'On Going';
}

function calculateDaysSinceProcessed(order) {
    if (!order.po_processed_date) return null;

    const processed = new Date(order.po_processed_date);
    const today = new Date();
    const diffTime = Math.abs(today - processed);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    return diffDays;
}

function calculateWarnings(order) {
    const warnings = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Warning 1: Missing estimate
    if (!order.estimated_production_date && !order.actual_production_date) {
        warnings.push({ level: 'warning', message: 'No Estimate' });
    }

    // Warning 2: Overdue estimate
    if (order.estimated_production_date && !order.actual_production_date) {
        const estimate = new Date(order.estimated_production_date);
        estimate.setHours(0, 0, 0, 0);

        if (today > estimate) {
            warnings.push({ level: 'critical', message: 'Overdue' });
        }
    }

    // Warning 3: Exceeds customer expectation
    if (order.actual_production_date && order.expected_production_date) {
        const actual = new Date(order.actual_production_date);
        const expected = new Date(order.expected_production_date);

        if (actual > expected) {
            warnings.push({ level: 'warning', message: 'Late' });
        }
    }

    return warnings;
}

// ============================================
// FILTERS & SEARCH
// ============================================

function applyFilters() {
    let orders = [...filteredOrders];

    // View filter (sales)
    if (currentView === 'sales' && selectedSales) {
        orders = orders.filter(o => o.sales_pic === selectedSales);
    }

    // Status filter
    const statusFilter = document.getElementById('filterStatus').value;
    if (statusFilter) {
        orders = orders.filter(o => calculateProductionStatus(o) === statusFilter);
    }

    // Warning filter
    const warningFilter = document.getElementById('filterWarning').value;
    if (warningFilter === 'warned') {
        orders = orders.filter(o => calculateWarnings(o).length > 0);
    }

    return orders;
}

function handleSearch(e) {
    const query = e.target.value.toLowerCase().trim();

    if (!query) {
        filteredOrders = [...allOrders];
    } else {
        filteredOrders = allOrders.filter(order => {
            return (
                (order.customer_name && order.customer_name.toLowerCase().includes(query)) ||
                (order.sales_pic && order.sales_pic.toLowerCase().includes(query)) ||
                (order.po_number && order.po_number.toLowerCase().includes(query)) ||
                (order.invoice_number && order.invoice_number.toLowerCase().includes(query)) ||
                (order.pi_hikvision && order.pi_hikvision.toLowerCase().includes(query))
            );
        });
    }

    currentPage = 1;
    renderDashboard();
}

function handleFilterChange() {
    currentPage = 1;
    renderDashboard();
}

function handleSort(column) {
    if (sortColumn === column) {
        sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
        sortColumn = column;
        sortDirection = 'asc';
    }

    // Update UI
    document.querySelectorAll('.table th.sortable').forEach(th => {
        th.classList.remove('sort-asc', 'sort-desc');
    });

    const th = document.querySelector(`.table th[data-sort="${column}"]`);
    th.classList.add(sortDirection === 'asc' ? 'sort-asc' : 'sort-desc');

    renderTable();
}

function sortOrders(orders) {
    return orders.sort((a, b) => {
        let aVal = a[sortColumn];
        let bVal = b[sortColumn];

        // Handle null/undefined
        if (!aVal && !bVal) return 0;
        if (!aVal) return 1;
        if (!bVal) return -1;

        // String comparison
        if (typeof aVal === 'string') {
            aVal = aVal.toLowerCase();
            bVal = bVal.toLowerCase();
        }

        if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
        return 0;
    });
}

// ============================================
// PAGINATION
// ============================================

function getTotalPages() {
    const orders = applyFilters();
    return Math.max(1, Math.ceil(orders.length / itemsPerPage));
}

function goToPage(page) {
    const totalPages = getTotalPages();
    if (page < 1 || page > totalPages) return;

    currentPage = page;
    renderTable();
    renderPagination();
}

function handleItemsPerPageChange(e) {
    itemsPerPage = parseInt(e.target.value);
    currentPage = 1;
    renderDashboard();
}

// ============================================
// VIEW MANAGEMENT
// ============================================

function handleViewChange(e) {
    currentView = e.target.value;

    const salesFilter = document.getElementById('salesFilter');

    if (currentView === 'sales') {
        salesFilter.classList.remove('hidden');
    } else {
        salesFilter.classList.add('hidden');
        selectedSales = '';
    }

    renderDashboard();
}

function handleSalesFilterChange(e) {
    selectedSales = e.target.value;
    renderDashboard();
}

function populateSalesFilter() {
    const salesSet = new Set(allOrders.map(o => o.sales_pic).filter(Boolean));
    const salesArray = Array.from(salesSet).sort();

    const select = document.getElementById('salesFilter');
    const currentValue = select.value;

    select.innerHTML = '<option value="">All Sales</option>';
    salesArray.forEach(sales => {
        const option = document.createElement('option');
        option.value = sales;
        option.textContent = sales;
        select.appendChild(option);
    });

    if (currentValue && salesArray.includes(currentValue)) {
        select.value = currentValue;
    }
}

// ============================================
// MODAL MANAGEMENT
// ============================================

function openOrderModal(orderId = null) {
    currentEditingId = orderId;

    const modal = document.getElementById('orderModal');
    const title = document.getElementById('orderModalTitle');
    const saveBtn = document.getElementById('saveButtonText');

    if (orderId) {
        title.textContent = 'Edit Order';
        saveBtn.textContent = 'Update Order';

        // Load order data
        const order = allOrders.find(o => o.id === orderId);
        if (order) {
            populateOrderForm(order);
        }
    } else {
        title.textContent = 'Add New Order';
        saveBtn.textContent = 'Save Order';
        document.getElementById('orderForm').reset();
    }

    modal.classList.add('active');
}

function closeOrderModal() {
    document.getElementById('orderModal').classList.remove('active');
    document.getElementById('orderForm').reset();
    currentEditingId = null;
}

function populateOrderForm(order) {
    document.getElementById('orderId').value = order.id;
    document.getElementById('customerName').value = order.customer_name || '';
    document.getElementById('salesPIC').value = order.sales_pic || '';
    document.getElementById('invoiceNumber').value = order.invoice_number || '';
    document.getElementById('poNumber').value = order.po_number || '';
    document.getElementById('poDate').value = order.po_date || '';
    document.getElementById('poReceivedDate').value = order.po_received_date || '';
    document.getElementById('poProcessedDate').value = order.po_processed_date || '';
    document.getElementById('piHikvision').value = order.pi_hikvision || '';
    document.getElementById('estimatedProductionDate').value = order.estimated_production_date || '';
    document.getElementById('expectedProductionDate').value = order.expected_production_date || '';
    document.getElementById('actualProductionDate').value = order.actual_production_date || '';
    document.getElementById('productionNotes').value = order.production_notes || '';
    document.getElementById('estimatedDeliveryDate').value = order.estimated_delivery_date || '';
    document.getElementById('estimatedArrivalDate').value = order.estimated_arrival_date || '';
    document.getElementById('itemTypes').value = order.item_types || '';
    document.getElementById('itemQuantities').value = order.item_quantities || '';
    document.getElementById('orderNotes').value = order.order_notes || '';
}

async function handleSaveOrder() {
    const form = document.getElementById('orderForm');

    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const orderData = {
        customer_name: document.getElementById('customerName').value.trim(),
        sales_pic: document.getElementById('salesPIC').value.trim(),
        invoice_number: document.getElementById('invoiceNumber').value.trim() || null,
        po_number: document.getElementById('poNumber').value.trim(),
        po_date: document.getElementById('poDate').value || null,
        po_received_date: document.getElementById('poReceivedDate').value || null,
        po_processed_date: document.getElementById('poProcessedDate').value || null,
        pi_hikvision: document.getElementById('piHikvision').value.trim() || null,
        estimated_production_date: document.getElementById('estimatedProductionDate').value || null,
        expected_production_date: document.getElementById('expectedProductionDate').value || null,
        actual_production_date: document.getElementById('actualProductionDate').value || null,
        production_notes: document.getElementById('productionNotes').value.trim() || null,
        estimated_delivery_date: document.getElementById('estimatedDeliveryDate').value || null,
        estimated_arrival_date: document.getElementById('estimatedArrivalDate').value || null,
        item_types: document.getElementById('itemTypes').value.trim() || null,
        item_quantities: document.getElementById('itemQuantities').value.trim() || null,
        order_notes: document.getElementById('orderNotes').value.trim() || null,
    };

    await saveOrder(orderData);
}

// ============================================
// EXCEL UPLOAD
// ============================================

function openUploadModal() {
    document.getElementById('uploadModal').classList.add('active');
    document.getElementById('excelFileInput').value = '';
    document.getElementById('uploadPreview').classList.add('hidden');
    document.getElementById('confirmUpload').disabled = true;
    excelData = null;
}

function closeUploadModal() {
    document.getElementById('uploadModal').classList.remove('active');
}

function handleFileSelect(e) {
    const file = e.target.files[0];

    if (!file) {
        excelData = null;
        document.getElementById('uploadPreview').classList.add('hidden');
        return;
    }

    const reader = new FileReader();

    reader.onload = (event) => {
        try {
            const data = new Uint8Array(event.target.result);
            const workbook = XLSX.read(data, { type: 'array' });

            // Get first sheet
            const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
            const jsonData = XLSX.utils.sheet_to_json(firstSheet);

            if (jsonData.length === 0) {
                showToast('error', 'Empty File', 'The Excel file appears to be empty.');
                return;
            }

            excelData = parseExcelData(jsonData);
            displayExcelPreview(excelData);
            document.getElementById('confirmUpload').disabled = false;

        } catch (error) {
            console.error('Error reading Excel file:', error);
            showToast('error', 'Parse Error', 'Failed to read Excel file: ' + error.message);
        }
    };

    reader.readAsArrayBuffer(file);
}

function parseExcelData(jsonData) {
    return jsonData.map(row => {
        return {
            customer_name: row['Customer Name'] || row['customer_name'] || null,
            sales_pic: row['Sales PIC'] || row['sales_pic'] || null,
            invoice_number: row['Nomor Invoice'] || row['Invoice Number'] || row['invoice_number'] || null,
            po_number: row['Nomor PO'] || row['PO Number'] || row['po_number'] || null,
            po_date: parseExcelDate(row['Tanggal PO'] || row['PO Date'] || row['po_date']),
            po_received_date: parseExcelDate(row['Tanggal PO diterima'] || row['PO Received Date'] || row['po_received_date']),
            po_processed_date: parseExcelDate(row['Tanggal PO diproses'] || row['PO Processed Date'] || row['po_processed_date']),
            pi_hikvision: row['No. PI Hikvision'] || row['PI Hikvision'] || row['pi_hikvision'] || null,
            estimated_production_date: parseExcelDate(row['Tanggal Estimasi Selesai Produksi'] || row['Estimated Production Date'] || row['estimated_production_date']),
            expected_production_date: parseExcelDate(row['Expected Estimasi Selesai Produksi'] || row['Expected Production Date'] || row['expected_production_date']),
            actual_production_date: parseExcelDate(row['Tanggal Selesai Produksi'] || row['Actual Production Date'] || row['actual_production_date']),
            production_notes: row['Keterangan Tambahan Tentang Proses Produksi'] || row['Production Notes'] || row['production_notes'] || null,
            estimated_delivery_date: parseExcelDate(row['Tanggal Estimate Time Delivery'] || row['ETD'] || row['estimated_delivery_date']),
            estimated_arrival_date: parseExcelDate(row['Tanggal Estimate Time Arrival'] || row['ETA'] || row['estimated_arrival_date']),
            item_types: row['List Type Barang'] || row['Item Types'] || row['item_types'] || null,
            item_quantities: row['Quantity Type Barang'] || row['Item Quantities'] || row['item_quantities'] || null,
            order_notes: row['Kolom keterangan'] || row['Order Notes'] || row['order_notes'] || null,
        };
    });
}

function parseExcelDate(value) {
    if (!value) return null;

    // If it's a number (Excel date serial)
    if (typeof value === 'number') {
        const date = XLSX.SSF.parse_date_code(value);
        return `${date.y}-${String(date.m).padStart(2, '0')}-${String(date.d).padStart(2, '0')}`;
    }

    // If it's already a string date
    if (typeof value === 'string') {
        // Try to parse various date formats
        const parsed = new Date(value);
        if (!isNaN(parsed.getTime())) {
            const year = parsed.getFullYear();
            const month = String(parsed.getMonth() + 1).padStart(2, '0');
            const day = String(parsed.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        }
    }

    return null;
}

function displayExcelPreview(data) {
    const preview = document.getElementById('uploadPreview');
    const head = document.getElementById('previewTableHead');
    const body = document.getElementById('previewTableBody');
    const rowCount = document.getElementById('rowCount');

    rowCount.textContent = data.length;

    // Headers
    const headers = ['Customer', 'Sales', 'PO Number', 'PO Date', 'Items'];
    head.innerHTML = '<tr>' + headers.map(h => `<th>${h}</th>`).join('') + '</tr>';

    // Rows (first 5)
    body.innerHTML = '';
    data.slice(0, 5).forEach(row => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
      <td>${escapeHtml(row.customer_name || '-')}</td>
      <td>${escapeHtml(row.sales_pic || '-')}</td>
      <td>${escapeHtml(row.po_number || '-')}</td>
      <td>${row.po_date || '-'}</td>
      <td>${escapeHtml((row.item_types || '').substring(0, 30))}${(row.item_types || '').length > 30 ? '...' : ''}</td>
    `;
        body.appendChild(tr);
    });

    preview.classList.remove('hidden');
}

async function handleUploadConfirm() {
    if (!excelData || excelData.length === 0) {
        showToast('error', 'No Data', 'No data to import.');
        return;
    }

    await bulkInsertOrders(excelData);
}

// ============================================
// EXCEL EXPORT
// ============================================

function exportToExcel() {
    const orders = applyFilters();

    if (orders.length === 0) {
        showToast('warning', 'No Data', 'No orders to export.');
        return;
    }

    // Prepare data for export
    const exportData = orders.map(order => ({
        'Customer Name': order.customer_name || '',
        'Sales PIC': order.sales_pic || '',
        'Invoice Number': order.invoice_number || '',
        'PO Number': order.po_number || '',
        'PO Date': order.po_date || '',
        'PO Received Date': order.po_received_date || '',
        'PO Processed Date': order.po_processed_date || '',
        'PI Hikvision': order.pi_hikvision || '',
        'Estimated Production Date': order.estimated_production_date || '',
        'Expected Production Date': order.expected_production_date || '',
        'Actual Production Date': order.actual_production_date || '',
        'Production Status': calculateProductionStatus(order),
        'Production Notes': order.production_notes || '',
        'Estimated Delivery Date': order.estimated_delivery_date || '',
        'Estimated Arrival Date': order.estimated_arrival_date || '',
        'Days Since Processed': calculateDaysSinceProcessed(order) || '',
        'Item Types': order.item_types || '',
        'Item Quantities': order.item_quantities || '',
        'Order Notes': order.order_notes || '',
    }));

    // Create workbook
    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Orders');

    // Generate filename with date
    const date = new Date().toISOString().split('T')[0];
    const filename = `indent-orders-${date}.xlsx`;

    // Download
    XLSX.writeFile(wb, filename);

    showToast('success', 'Export Success', `Exported ${orders.length} orders to ${filename}`);
}

// ============================================
// VIEW ORDER DETAILS
// ============================================

function viewOrder(orderId) {
    const order = allOrders.find(o => o.id === orderId);
    if (!order) return;

    const body = document.getElementById('viewModalBody');
    const status = calculateProductionStatus(order);
    const warnings = calculateWarnings(order);
    const daysSince = calculateDaysSinceProcessed(order);

    body.innerHTML = `
    <div style="display: grid; gap: var(--spacing-lg);">
      <div>
        <h4 style="color: var(--primary); margin-bottom: var(--spacing-md);">📋 Order Information</h4>
        <table class="table" style="font-size: var(--text-sm);">
          <tr><td><strong>Customer Name</strong></td><td>${escapeHtml(order.customer_name || '-')}</td></tr>
          <tr><td><strong>Sales PIC</strong></td><td>${escapeHtml(order.sales_pic || '-')}</td></tr>
          <tr><td><strong>Invoice Number</strong></td><td>${escapeHtml(order.invoice_number || '-')}</td></tr>
          <tr><td><strong>PO Number</strong></td><td><code>${escapeHtml(order.po_number || '-')}</code></td></tr>
          <tr><td><strong>PO Date</strong></td><td>${formatDate(order.po_date)}</td></tr>
          <tr><td><strong>PO Received Date</strong></td><td>${formatDate(order.po_received_date)}</td></tr>
          <tr><td><strong>PO Processed Date</strong></td><td>${formatDate(order.po_processed_date)}</td></tr>
          <tr><td><strong>Days Since Processed</strong></td><td>${daysSince !== null ? `${daysSince} days` : '-'}</td></tr>
        </table>
      </div>
      
      <div>
        <h4 style="color: var(--primary); margin-bottom: var(--spacing-md);">🏭 Production Tracking</h4>
        <table class="table" style="font-size: var(--text-sm);">
          <tr><td><strong>PI Hikvision</strong></td><td>${escapeHtml(order.pi_hikvision || '-')}</td></tr>
          <tr><td><strong>Estimated Production Date</strong></td><td>${formatDate(order.estimated_production_date)}</td></tr>
          <tr><td><strong>Expected Production Date</strong></td><td>${formatDate(order.expected_production_date)}</td></tr>
          <tr><td><strong>Actual Production Date</strong></td><td>${formatDate(order.actual_production_date)}</td></tr>
          <tr><td><strong>Production Status</strong></td><td>${renderStatusBadge(status)}</td></tr>
          <tr><td><strong>Production Notes</strong></td><td>${escapeHtml(order.production_notes || '-')}</td></tr>
          <tr><td><strong>Warnings</strong></td><td>${renderWarnings(warnings)}</td></tr>
        </table>
      </div>
      
      <div>
        <h4 style="color: var(--primary); margin-bottom: var(--spacing-md);">🚚 Delivery Information</h4>
        <table class="table" style="font-size: var(--text-sm);">
          <tr><td><strong>Estimated Delivery (ETD)</strong></td><td>${formatDate(order.estimated_delivery_date)}</td></tr>
          <tr><td><strong>Estimated Arrival (ETA)</strong></td><td>${formatDate(order.estimated_arrival_date)}</td></tr>
        </table>
      </div>
      
      <div>
        <h4 style="color: var(--primary); margin-bottom: var(--spacing-md);">📦 Order Details</h4>
        <table class="table" style="font-size: var(--text-sm);">
          <tr><td><strong>Item Types</strong></td><td style="white-space: pre-wrap;">${escapeHtml(order.item_types || '-')}</td></tr>
          <tr><td><strong>Item Quantities</strong></td><td style="white-space: pre-wrap;">${escapeHtml(order.item_quantities || '-')}</td></tr>
          <tr><td><strong>Order Notes</strong></td><td style="white-space: pre-wrap;">${escapeHtml(order.order_notes || '-')}</td></tr>
        </table>
      </div>
    </div>
  `;

    // Store current order ID for edit button
    document.getElementById('editFromView').dataset.orderId = orderId;

    document.getElementById('viewModal').classList.add('active');
}

function closeViewModal() {
    document.getElementById('viewModal').classList.remove('active');
}

function handleEditFromView() {
    const orderId = document.getElementById('editFromView').dataset.orderId;
    closeViewModal();
    openOrderModal(orderId);
}

// Make functions globally accessible
window.viewOrder = viewOrder;
window.editOrder = (id) => openOrderModal(id);
window.deleteOrder = deleteOrder;

// ============================================
// THEME MANAGEMENT
// ============================================

function toggleTheme() {
    const html = document.documentElement;
    const currentTheme = html.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

    html.setAttribute('data-theme', newTheme);

    const btn = document.getElementById('themeToggle');
    btn.textContent = newTheme === 'dark' ? '🌙 Dark Mode' : '☀️ Light Mode';

    localStorage.setItem('theme', newTheme);
}

// Load saved theme
const savedTheme = localStorage.getItem('theme') || 'dark';
document.documentElement.setAttribute('data-theme', savedTheme);
const themeBtn = document.getElementById('themeToggle');
if (themeBtn) {
    themeBtn.textContent = savedTheme === 'dark' ? '🌙 Dark Mode' : '☀️ Light Mode';
}

// ============================================
// UI UTILITIES
// ============================================

function showLoading(show) {
    const overlay = document.getElementById('loadingOverlay');
    if (show) {
        overlay.classList.remove('hidden');
    } else {
        overlay.classList.add('hidden');
    }
}

function showToast(type, title, message) {
    const container = document.getElementById('toastContainer');

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    const icons = {
        success: '✓',
        error: '✕',
        warning: '⚠',
        info: 'ℹ'
    };

    toast.innerHTML = `
    <div class="toast-icon">${icons[type] || icons.info}</div>
    <div class="toast-content">
      <div class="toast-title">${escapeHtml(title)}</div>
      <div class="toast-message">${escapeHtml(message)}</div>
    </div>
  `;

    container.appendChild(toast);

    // Auto remove after 5 seconds
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
    }, 5000);
}

function formatDate(dateString) {
    if (!dateString) return '-';

    try {
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    } catch {
        return dateString;
    }
}

function escapeHtml(text) {
    if (!text) return text;

    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// ============================================
// ERROR HANDLING
// ============================================

window.addEventListener('error', (e) => {
    console.error('Global error:', e.error);
    showToast('error', 'Application Error', 'An unexpected error occurred. Please refresh the page.');
});

window.addEventListener('unhandledrejection', (e) => {
    console.error('Unhandled promise rejection:', e.reason);
    showToast('error', 'Promise Error', 'An async operation failed. Please try again.');
});
