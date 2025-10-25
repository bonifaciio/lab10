import React, { useState, useEffect } from 'react';
import './App.css';
import {
  Container,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Snackbar,
  Alert,
  CircularProgress,
  Box,
  createTheme,
  ThemeProvider
} from '@mui/material';
import { blue, green } from '@mui/material/colors';
import AddIcon from '@mui/icons-material/Add';

// Crear tema personalizado
const theme = createTheme({
  palette: {
    primary: {
      main: blue[700],
    },
    secondary: {
      main: green[500],
    },
  },
  components: {
    MuiTableHead: {
      styleOverrides: {
        root: {
          backgroundColor: blue[700],
          '& .MuiTableCell-head': {
            color: 'white',
            fontWeight: 'bold',
          },
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          '&:nth-of-type(odd)': {
            backgroundColor: blue[50],
          },
          '&:hover': {
            backgroundColor: blue[100],
            cursor: 'pointer',
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          textTransform: 'none',
          fontSize: '1rem',
          padding: '8px 24px',
        },
      },
    },
  },
});

function App() {
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [nuevoProducto, setNuevoProducto] = useState({
    descripcion: '',
    precio: ''
  });

  const cargarProductos = () => {
    fetch('http://localhost:8000/api/producto/')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => setProductos(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    cargarProductos();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:8000/api/producto/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(nuevoProducto),
      });

      if (!response.ok) throw new Error('Error al crear producto');

      const productoCreado = await response.json();
      setProductos([...productos, productoCreado]);
      setOpenDialog(false);
      setSnackbar({
        open: true,
        message: 'Producto agregado exitosamente',
        severity: 'success'
      });
      setNuevoProducto({ descripcion: '', precio: '' });

    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Error al crear el producto: ' + error.message,
        severity: 'error'
      });
    }
  };

  if (loading) return (
    <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
      <CircularProgress />
    </Box>
  );

  if (error) return (
    <Container>
      <Alert severity="error">Error al recuperar datos: {error}</Alert>
    </Container>
  );

  return (
    <ThemeProvider theme={theme}>
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Paper 
          elevation={3} 
          sx={{ 
            p: 3,
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            backdropFilter: 'blur(10px)',
          }}
        >
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
            <Typography 
              variant="h4" 
              component="h1"
              sx={{ 
                fontWeight: 'bold',
                color: theme.palette.primary.main,
                textShadow: '1px 1px 2px rgba(0,0,0,0.1)'
              }}
            >
              Lista de Productos
            </Typography>
            <Button
              variant="contained"
              color="primary"
              startIcon={<AddIcon />}
              onClick={() => setOpenDialog(true)}
              sx={{
                boxShadow: 2,
                '&:hover': {
                  boxShadow: 4,
                  transform: 'translateY(-2px)',
                  transition: 'all 0.2s ease-in-out'
                }
              }}
            >
              Nuevo Producto
            </Button>
          </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Código</TableCell>
              <TableCell>Descripción</TableCell>
              <TableCell align="right">Precio</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
          {productos.map((prod) => (
            <TableRow key={prod.codigo} hover>
              <TableCell>{prod.codigo}</TableCell>
              <TableCell>{prod.descripcion}</TableCell>
              <TableCell align="right" sx={{ 
                color: 'secondary.main',
                fontWeight: 'bold',
                fontFamily: 'monospace'
              }}>
                ${prod.precio.toFixed(2)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>

    {/* Dialog para nuevo producto */}
    <Dialog 
      open={openDialog} 
      onClose={() => setOpenDialog(false)}
      PaperProps={{
        elevation: 8,
        sx: { borderRadius: 2 }
      }}
    >
      <form onSubmit={handleSubmit}>
        <DialogTitle sx={{ 
          backgroundColor: 'primary.main', 
          color: 'white',
          fontWeight: 'bold'
        }}>
          Nuevo Producto
        </DialogTitle>
        <DialogContent sx={{ mt: 2 }}>
          <TextField
            autoFocus
            margin="dense"
            label="Descripción"
            type="text"
            fullWidth
            value={nuevoProducto.descripcion}
            onChange={(e) => setNuevoProducto({
              ...nuevoProducto,
              descripcion: e.target.value
            })}
            required
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Precio"
            type="number"
            fullWidth
            value={nuevoProducto.precio}
            onChange={(e) => setNuevoProducto({
              ...nuevoProducto,
              precio: e.target.value
            })}
            required
            inputProps={{ step: "0.01", min: "0" }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2, backgroundColor: 'grey.50' }}>
          <Button 
            onClick={() => setOpenDialog(false)}
            sx={{ color: 'grey.600' }}
          >
            Cancelar
          </Button>
          <Button 
            type="submit" 
            variant="contained" 
            color="primary"
          >
            Guardar
          </Button>
        </DialogActions>
      </form>
    </Dialog>

    {/* Snackbar para notificaciones */}
    <Snackbar
      open={snackbar.open}
      autoHideDuration={6000}
      onClose={() => setSnackbar({ ...snackbar, open: false })}
    >
      <Alert 
        severity={snackbar.severity} 
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        elevation={6}
        variant="filled"
      >
        {snackbar.message}
      </Alert>
    </Snackbar>
        </Paper>
      </Container>
    </ThemeProvider>
  );
}

export default App;

