// @ts-ignore
import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Divider,
  Button,
  TextField,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Tabs,
  Tab,
  LinearProgress,
  Alert,
  Chip,
  Menu,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  useTheme,
} from '@mui/material';
import {
  AttachMoney as MoneyIcon,
  AccountBalance as AccountBalanceIcon,
  Receipt as ReceiptIcon,
  Payment as PaymentIcon,
  Add as AddIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  GetApp as DownloadIcon,
  Print as PrintIcon,
  MoreVert as MoreVertIcon,
} from '@mui/icons-material';
import { format } from 'date-fns';
import PageHeader from '../../components/common/PageHeader';
import api from '../../services/api';

// Define types for financial data
interface Transaction {
  id: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  description: string;
  date: string;
  paymentMethod: string;
  reference: string;
  status: 'completed' | 'pending' | 'cancelled';
}

interface FeeSummary {
  totalCollected: number;
  pendingAmount: number;
  overdueAmount: number;
  totalStudents: number;
  paidStudents: number;
  unpaidStudents: number;
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel = (props: TabPanelProps) => {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
};

const AdminFinance: React.FC = () => {
  const theme = useTheme();
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [feeSummary, setFeeSummary] = useState<FeeSummary>({
    totalCollected: 0,
    pendingAmount: 0,
    overdueAmount: 0,
    totalStudents: 0,
    paidStudents: 0,
    unpaidStudents: 0,
  });
  
  // Table pagination
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  
  // Menu
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedTransactionId, setSelectedTransactionId] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');

  // Load mock data
  useEffect(() => {
    const loadFinanceData = async () => {
      setLoading(true);
      
      try {
        // In a real implementation, these would be API calls
        // const transactionsResponse = await api.get('/admin/finances/transactions');
        // const feeSummaryResponse = await api.get('/admin/finances/summary');
        
        // Mock data
        const mockTransactions: Transaction[] = [
          {
            id: '1',
            amount: 500,
            type: 'income',
            category: 'Tuition Fee',
            description: 'John Smith - Grade 10A - Term 1',
            date: '2023-09-05',
            paymentMethod: 'Credit Card',
            reference: 'TF-2023-001',
            status: 'completed',
          },
          {
            id: '2',
            amount: 750,
            type: 'income',
            category: 'Admission Fee',
            description: 'Emma Johnson - New Admission Grade 8',
            date: '2023-09-10',
            paymentMethod: 'Bank Transfer',
            reference: 'AF-2023-052',
            status: 'completed',
          },
          {
            id: '3',
            amount: 250,
            type: 'expense',
            category: 'Supplies',
            description: 'Science Lab Equipment',
            date: '2023-09-12',
            paymentMethod: 'School Account',
            reference: 'EXP-2023-118',
            status: 'completed',
          },
          {
            id: '4',
            amount: 500,
            type: 'income',
            category: 'Tuition Fee',
            description: 'Sarah Williams - Grade 9B - Term 1',
            date: '2023-09-15',
            paymentMethod: 'Cash',
            reference: 'TF-2023-134',
            status: 'completed',
          },
          {
            id: '5',
            amount: 350,
            type: 'expense',
            category: 'Utilities',
            description: 'Electricity Bill - September',
            date: '2023-09-20',
            paymentMethod: 'School Account',
            reference: 'EXP-2023-122',
            status: 'pending',
          },
          {
            id: '6',
            amount: 500,
            type: 'income',
            category: 'Tuition Fee',
            description: 'Michael Brown - Grade 11A - Term 1',
            date: '2023-09-22',
            paymentMethod: 'Credit Card',
            reference: 'TF-2023-162',
            status: 'pending',
          },
          {
            id: '7',
            amount: 180,
            type: 'expense',
            category: 'Maintenance',
            description: 'Plumbing Repair - Main Building',
            date: '2023-09-25',
            paymentMethod: 'Cash',
            reference: 'EXP-2023-129',
            status: 'completed',
          },
          {
            id: '8',
            amount: 500,
            type: 'income',
            category: 'Tuition Fee',
            description: 'Emily Davis - Grade 10C - Term 1',
            date: '2023-09-28',
            paymentMethod: 'Bank Transfer',
            reference: 'TF-2023-187',
            status: 'completed',
          },
          {
            id: '9',
            amount: 1200,
            type: 'expense',
            category: 'Salaries',
            description: 'Part-time Staff Payment - September',
            date: '2023-09-30',
            paymentMethod: 'Bank Transfer',
            reference: 'EXP-2023-135',
            status: 'pending',
          },
          {
            id: '10',
            amount: 500,
            type: 'income',
            category: 'Tuition Fee',
            description: 'James Wilson - Grade 12B - Term 1',
            date: '2023-10-02',
            paymentMethod: 'Credit Card',
            reference: 'TF-2023-201',
            status: 'completed',
          },
        ];
        
        const mockFeeSummary: FeeSummary = {
          totalCollected: 3250,
          pendingAmount: 1500,
          overdueAmount: 750,
          totalStudents: 250,
          paidStudents: 180,
          unpaidStudents: 70,
        };
        
        setTimeout(() => {
          setTransactions(mockTransactions);
          setFeeSummary(mockFeeSummary);
          setLoading(false);
        }, 800);
      } catch (err: any) {
        console.error('Error loading finance data:', err);
        setError(err.message || 'Failed to load financial data');
        setLoading(false);
      }
    };
    
    loadFinanceData();
  }, []);

  // Event handlers
  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };
  
  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };
  
  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };
  
  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, transactionId: string) => {
    setAnchorEl(event.currentTarget);
    setSelectedTransactionId(transactionId);
  };
  
  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedTransactionId(null);
  };

  const handleViewDetails = () => {
    // Implement view details functionality
    console.log(`View details for transaction: ${selectedTransactionId}`);
    handleMenuClose();
  };
  
  const handlePrint = () => {
    // Implement print functionality
    console.log(`Print transaction: ${selectedTransactionId}`);
    handleMenuClose();
  };
  
  const handleExport = () => {
    // Implement export functionality
    console.log(`Export transaction: ${selectedTransactionId}`);
    handleMenuClose();
  };

  // Filter transactions based on search and filters
  const filteredTransactions = transactions.filter((transaction) => {
    const matchesSearch = 
      transaction.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      transaction.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      transaction.reference.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesType = 
      typeFilter === 'all' || 
      transaction.type === typeFilter;
    
    const matchesStatus = 
      statusFilter === 'all' || 
      transaction.status === statusFilter;
    
    // Simple date filter, can be expanded with more options
    const matchesDate = 
      dateFilter === 'all' || 
      (dateFilter === 'thisMonth' && new Date(transaction.date).getMonth() === new Date().getMonth());
    
    return matchesSearch && matchesType && matchesStatus && matchesDate;
  });

  return (
    <Box>
      <PageHeader
        title="Financial Management"
        subtitle="Manage school finances, fees, and transactions"
      />
      
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}
      
      {/* Financial Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ 
            height: '100%', 
            borderLeft: `4px solid ${theme.palette.primary.main}` 
          }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="subtitle2" color="text.secondary">
                  Total Collected
                </Typography>
                <MoneyIcon color="primary" />
              </Box>
              <Typography variant="h5" sx={{ mt: 1, mb: 1 }}>
                ${feeSummary.totalCollected.toLocaleString()}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                From {feeSummary.paidStudents} students
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ 
            height: '100%', 
            borderLeft: `4px solid ${theme.palette.warning.main}` 
          }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="subtitle2" color="text.secondary">
                  Pending Amount
                </Typography>
                <ReceiptIcon sx={{ color: theme.palette.warning.main }} />
              </Box>
              <Typography variant="h5" sx={{ mt: 1, mb: 1 }}>
                ${feeSummary.pendingAmount.toLocaleString()}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                From {feeSummary.unpaidStudents} students
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ 
            height: '100%',
            borderLeft: `4px solid ${theme.palette.error.main}` 
          }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="subtitle2" color="text.secondary">
                  Overdue Amount
                </Typography>
                <PaymentIcon sx={{ color: theme.palette.error.main }} />
              </Box>
              <Typography variant="h5" sx={{ mt: 1, mb: 1 }}>
                ${feeSummary.overdueAmount.toLocaleString()}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                30+ days overdue
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ 
            height: '100%',
            borderLeft: `4px solid ${theme.palette.success.main}` 
          }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="subtitle2" color="text.secondary">
                  Balance
                </Typography>
                <AccountBalanceIcon sx={{ color: theme.palette.success.main }} />
              </Box>
              <Typography variant="h5" sx={{ mt: 1, mb: 1 }}>
                ${(feeSummary.totalCollected - transactions
                  .filter(t => t.type === 'expense' && t.status === 'completed')
                  .reduce((sum, t) => sum + t.amount, 0)).toLocaleString()}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Current balance
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      
      {/* Tabs for different finance views */}
      <Paper sx={{ mb: 3 }}>
        <Tabs 
          value={tabValue} 
          onChange={handleTabChange} 
          aria-label="finance tabs"
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab label="Transactions" />
          <Tab label="Fee Management" />
          <Tab label="Expenses" />
          <Tab label="Reports" />
        </Tabs>
        
        {/* Transactions Tab */}
        <TabPanel value={tabValue} index={0}>
          {loading ? (
            <Box sx={{ width: '100%' }}>
              <LinearProgress />
            </Box>
          ) : (
            <>
              {/* Filters and Actions */}
              <Box sx={{ 
                display: 'flex', 
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 2,
                mb: 2 
              }}>
                <TextField
                  placeholder="Search transactions..."
                  size="small"
                  sx={{ minWidth: 250 }}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  InputProps={{
                    startAdornment: <SearchIcon fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />,
                  }}
                />
                
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <FormControl size="small" sx={{ minWidth: 120 }}>
                    <InputLabel>Type</InputLabel>
                    <Select
                      value={typeFilter}
                      label="Type"
                      onChange={(e) => setTypeFilter(e.target.value)}
                    >
                      <MenuItem value="all">All Types</MenuItem>
                      <MenuItem value="income">Income</MenuItem>
                      <MenuItem value="expense">Expense</MenuItem>
                    </Select>
                  </FormControl>
                  
                  <FormControl size="small" sx={{ minWidth: 120 }}>
                    <InputLabel>Status</InputLabel>
                    <Select
                      value={statusFilter}
                      label="Status"
                      onChange={(e) => setStatusFilter(e.target.value)}
                    >
                      <MenuItem value="all">All Status</MenuItem>
                      <MenuItem value="completed">Completed</MenuItem>
                      <MenuItem value="pending">Pending</MenuItem>
                      <MenuItem value="cancelled">Cancelled</MenuItem>
                    </Select>
                  </FormControl>
                  
                  <Button 
                    variant="contained" 
                    startIcon={<AddIcon />}
                    sx={{ ml: { xs: 0, md: 2 } }}
                  >
                    New Transaction
                  </Button>
                </Box>
              </Box>
              
              {/* Transactions Table */}
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Reference</TableCell>
                      <TableCell>Date</TableCell>
                      <TableCell>Description</TableCell>
                      <TableCell>Category</TableCell>
                      <TableCell>Amount</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell align="center">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredTransactions.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} align="center">
                          <Typography variant="body1" sx={{ py: 5 }} color="text.secondary">
                            No transactions found matching your filters
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredTransactions
                        .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                        .map((transaction) => (
                          <TableRow key={transaction.id} hover>
                            <TableCell>{transaction.reference}</TableCell>
                            <TableCell>{format(new Date(transaction.date), 'MMM d, yyyy')}</TableCell>
                            <TableCell>{transaction.description}</TableCell>
                            <TableCell>{transaction.category}</TableCell>
                            <TableCell>
                              <Typography
                                sx={{
                                  color: transaction.type === 'income' 
                                    ? theme.palette.success.main 
                                    : theme.palette.error.main,
                                  fontWeight: 'medium'
                                }}
                              >
                                {transaction.type === 'income' ? '+' : '-'}${transaction.amount}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Chip 
                                label={transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1)} 
                                size="small"
                                color={
                                  transaction.status === 'completed' 
                                    ? 'success' 
                                    : transaction.status === 'pending' 
                                      ? 'warning' 
                                      : 'error'
                                }
                                variant="outlined"
                              />
                            </TableCell>
                            <TableCell align="center">
                              <IconButton
                                size="small"
                                onClick={(e) => handleMenuOpen(e, transaction.id)}
                              >
                                <MoreVertIcon fontSize="small" />
                              </IconButton>
                            </TableCell>
                          </TableRow>
                        ))
                    )}
                  </TableBody>
                </Table>
                
                <TablePagination
                  rowsPerPageOptions={[5, 10, 25]}
                  component="div"
                  count={filteredTransactions.length}
                  rowsPerPage={rowsPerPage}
                  page={page}
                  onPageChange={handleChangePage}
                  onRowsPerPageChange={handleChangeRowsPerPage}
                />
              </TableContainer>
            </>
          )}
        </TabPanel>
        
        {/* Fee Management Tab */}
        <TabPanel value={tabValue} index={1}>
          <Box sx={{ textAlign: 'center', py: 5 }}>
            <Typography variant="h6" gutterBottom>
              Fee Management
            </Typography>
            <Typography variant="body1" color="text.secondary">
              This section will contain fee structure management, student fee records, and payment tracking.
            </Typography>
            <Button variant="contained" sx={{ mt: 2 }}>
              Set Up Fee Structure
            </Button>
          </Box>
        </TabPanel>
        
        {/* Expenses Tab */}
        <TabPanel value={tabValue} index={2}>
          <Box sx={{ textAlign: 'center', py: 5 }}>
            <Typography variant="h6" gutterBottom>
              Expense Management
            </Typography>
            <Typography variant="body1" color="text.secondary">
              This section will contain expense categories, budget allocation, and expense tracking.
            </Typography>
            <Button variant="contained" sx={{ mt: 2 }}>
              Add New Expense
            </Button>
          </Box>
        </TabPanel>
        
        {/* Reports Tab */}
        <TabPanel value={tabValue} index={3}>
          <Box sx={{ textAlign: 'center', py: 5 }}>
            <Typography variant="h6" gutterBottom>
              Financial Reports
            </Typography>
            <Typography variant="body1" color="text.secondary">
              This section will contain financial reports, income statements, and balance sheets.
            </Typography>
            <Button variant="contained" sx={{ mt: 2 }}>
              Generate Reports
            </Button>
          </Box>
        </TabPanel>
      </Paper>
      
      {/* Context Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        PaperProps={{
          sx: { width: 200 }
        }}
      >
        <MenuItem onClick={handleViewDetails}>
          <Typography variant="body2">View Details</Typography>
        </MenuItem>
        <MenuItem onClick={handlePrint}>
          <Typography variant="body2">Print Receipt</Typography>
        </MenuItem>
        <MenuItem onClick={handleExport}>
          <Typography variant="body2">Export</Typography>
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default AdminFinance; 