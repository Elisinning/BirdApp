import React, { useState, useEffect } from 'react';
import {
    Box,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
    TextField,
    CircularProgress,
    Alert,
    IconButton,
    Tooltip,
    Modal,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Grid
} from '@mui/material';
import { BsSearch, BsEye, BsClipboard2Pulse } from 'react-icons/bs';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider, DatePicker } from '@mui/x-date-pickers';
import esLocale from 'date-fns/locale/es';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const ListadoAves = () => {
    const navigate = useNavigate();
    const [aves, setAves] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [modalOpen, setModalOpen] = useState(false);
    const [aveSeleccionada, setAveSeleccionada] = useState(null);
    const [seguimiento, setSeguimiento] = useState({
        peso: '',
        estadoSalud: '',
        fecha: new Date(),
        comentarios: ''
    });
    const [successMessage, setSuccessMessage] = useState('');
    const [modalDetallesOpen, setModalDetallesOpen] = useState(false);
    const [aveDetalles, setAveDetalles] = useState(null);
    const [loadingDetalles, setLoadingDetalles] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/');
            return;
        }
        cargarAves();
    }, [navigate]);

    const cargarAves = async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            setError('No hay token disponible');
            navigate('/');
            return;
        }

        try {
            setLoading(true);
            const response = await axios.get('http://localhost:8080/aves', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
                }
            });

            if (response.data && Array.isArray(response.data)) {
                setAves(response.data);
            } else {
                setAves([]);
            }
        } catch (error) {
            console.error('Error al cargar aves:', error);
            if (error.response?.status === 401 || error.response?.status === 403) {
                localStorage.removeItem('token');
                localStorage.removeItem('userName');
                navigate('/');
                return;
            }
            setError('Error al cargar la lista de aves. Por favor, intente nuevamente.');
        } finally {
            setLoading(false);
        }
    };

    const avesFiltradas = aves.filter(ave => 
        ave.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ave.descripcion?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ave.nombreEspecie?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleOpenModal = (ave) => {
        setAveSeleccionada(ave);
        setSeguimiento({
            peso: '',
            estadoSalud: '',
            fecha: new Date(),
            comentarios: ''
        });
        setModalOpen(true);
    };

    const handleCloseModal = () => {
        setModalOpen(false);
        setAveSeleccionada(null);
        setSuccessMessage('');
    };

    const handleSeguimientoChange = (e) => {
        const { name, value } = e.target;
        setSeguimiento(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleFechaChange = (newDate) => {
        setSeguimiento(prev => ({
            ...prev,
            fecha: newDate
        }));
    };

    const handleSubmitSeguimiento = async () => {
        if (!aveSeleccionada) return;

        const token = localStorage.getItem('token');
        if (!token) {
            setError('No hay token disponible');
            navigate('/');
            return;
        }

        try {
            // Convertir el peso a número
            const peso = parseFloat(seguimiento.peso);
            if (isNaN(peso)) {
                setError('El peso debe ser un número válido');
                return;
            }

            // Preparar los datos en el formato que espera el backend
            const datosSeguimiento = {
                peso: peso,
                estadoSalud: seguimiento.estadoSalud,
                fechaSeguimiento: seguimiento.fecha.toISOString(),
                comentarios: seguimiento.comentarios || ''
            };

            console.log('Enviando datos de seguimiento:', datosSeguimiento);

            const response = await axios.post(
                `http://localhost:8080/aves/${aveSeleccionada.id}/seguimiento`,
                datosSeguimiento,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            console.log('Respuesta del servidor:', response.data);

            if (response.status === 200 || response.status === 201) {
                setSuccessMessage('Seguimiento registrado exitosamente');
                setTimeout(() => {
                    handleCloseModal();
                }, 2000);
            }
        } catch (error) {
            console.error('Error al registrar seguimiento:', error);
            if (error.response) {
                console.error('Detalles del error:', {
                    status: error.response.status,
                    data: error.response.data,
                    headers: error.response.headers
                });
                setError(error.response.data || 'Error al registrar el seguimiento');
            } else {
                setError('Error de conexión. Por favor, intente nuevamente.');
            }
        }
    };

    const handleOpenDetalles = async (ave) => {
        const token = localStorage.getItem('token');
        if (!token) {
            setError('No hay token disponible');
            navigate('/');
            return;
        }

        try {
            setLoadingDetalles(true);
            const response = await axios.get(`http://localhost:8080/aves/${ave.id}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Accept': 'application/json'
                }
            });

            setAveDetalles(response.data);
            setModalDetallesOpen(true);
        } catch (error) {
            console.error('Error al cargar detalles del ave:', error);
            setError(error.response?.data || 'Error al cargar los detalles del ave');
        } finally {
            setLoadingDetalles(false);
        }
    };

    const handleCloseDetalles = () => {
        setModalDetallesOpen(false);
        setAveDetalles(null);
    };

    const getEstadoSaludColor = (estado) => {
        switch (estado) {
            case 'excelente': return 'success.main';
            case 'bueno': return 'info.main';
            case 'regular': return 'warning.main';
            case 'malo': return 'error.main';
            case 'critico': return 'error.dark';
            default: return 'text.secondary';
        }
    };

    const getEstadoSaludIcon = (estado) => {
        switch (estado) {
            case 'excelente': return '🟢';
            case 'bueno': return '🟡';
            case 'regular': return '🟠';
            case 'malo': return '🔴';
            case 'critico': return '⛔';
            default: return '';
        }
    };

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '200px' }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box sx={{ maxWidth: 1200, mx: 'auto', mt: 4, p: 2 }}>
            <Paper elevation={3} sx={{ p: 4 }}>
                <Typography variant="h5" component="h2" gutterBottom align="center" sx={{ mb: 4 }}>
                    Listado de Aves
                </Typography>

                {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

                <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
                    <TextField
                        fullWidth
                        variant="outlined"
                        placeholder="Buscar por nombre, descripción o especie..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        InputProps={{
                            startAdornment: <BsSearch style={{ marginRight: 8, color: '#666' }} />
                        }}
                    />
                </Box>

                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>Nombre</TableCell>
                                <TableCell>Especie</TableCell>
                                <TableCell>Descripción</TableCell>
                                <TableCell align="center">Acciones</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {avesFiltradas.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={4} align="center">
                                        No se encontraron aves registradas
                                    </TableCell>
                                </TableRow>
                            ) : (
                                avesFiltradas.map((ave) => (
                                    <TableRow key={ave.id}>
                                        <TableCell>{ave.nombre}</TableCell>
                                        <TableCell>
                                            {ave.nombreEspecie || 'No especificada'}
                                        </TableCell>
                                        <TableCell>
                                            {ave.descripcion || 'Sin descripción'}
                                        </TableCell>
                                        <TableCell align="center">
                                            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1 }}>
                                                <Tooltip title="Ver detalles">
                                                    <IconButton
                                                        onClick={() => handleOpenDetalles(ave)}
                                                        size="small"
                                                        color="primary"
                                                    >
                                                        <BsEye />
                                                    </IconButton>
                                                </Tooltip>
                                                <Tooltip title="Registrar seguimiento">
                                                    <IconButton
                                                        onClick={() => handleOpenModal(ave)}
                                                        size="small"
                                                        color="primary"
                                                    >
                                                        <BsClipboard2Pulse />
                                                    </IconButton>
                                                </Tooltip>
                                            </Box>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>

            {/* Modal de Seguimiento */}
            <Dialog 
                open={modalOpen} 
                onClose={handleCloseModal}
                maxWidth="sm"
                fullWidth
                PaperProps={{
                    sx: {
                        borderRadius: 2,
                        boxShadow: '0 8px 32px rgba(0,0,0,0.1)'
                    }
                }}
            >
                <DialogTitle sx={{ 
                    bgcolor: 'primary.main', 
                    color: 'white',
                    py: 2,
                    px: 3,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1
                }}>
                    <BsClipboard2Pulse style={{ fontSize: '1.5rem' }} />
                    Registro de Seguimiento - {aveSeleccionada?.nombre}
                </DialogTitle>

                <DialogContent sx={{ p: 3 }}>
                    {error && (
                        <Alert 
                            severity="error" 
                            sx={{ mb: 2 }}
                            onClose={() => setError('')}
                        >
                            {error}
                        </Alert>
                    )}
                    {successMessage && (
                        <Alert 
                            severity="success" 
                            sx={{ mb: 2 }}
                            onClose={() => setSuccessMessage('')}
                        >
                            {successMessage}
                        </Alert>
                    )}
                    
                    <Box sx={{ mt: 2 }}>
                        <Grid container spacing={3}>
                            {/* Peso */}
                            <Grid item xs={12} sm={5}>
                                <TextField
                                    fullWidth
                                    label="Peso (gramos)"
                                    name="peso"
                                    type="number"
                                    value={seguimiento.peso}
                                    onChange={handleSeguimientoChange}
                                    required
                                    InputProps={{
                                        startAdornment: <Box sx={{ mr: 1, color: 'text.secondary' }}>⚖️</Box>,
                                        inputProps: { min: 0, step: "0.1" }
                                    }}
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            '&:hover fieldset': {
                                                borderColor: 'primary.main',
                                            },
                                        },
                                    }}
                                />
                            </Grid>

                            {/* Estado de Salud */}
                            <Grid item xs={12} sm={7}>
                                <FormControl fullWidth required>
                                    <InputLabel>Estado de Salud</InputLabel>
                                    <Select
                                        name="estadoSalud"
                                        value={seguimiento.estadoSalud}
                                        onChange={handleSeguimientoChange}
                                        label="Estado de Salud"
                                        startAdornment={
                                            <Box sx={{ mr: 1, color: 'text.secondary', minWidth: '24px' }}>
                                                {seguimiento.estadoSalud === 'excelente' && '🟢'}
                                                {seguimiento.estadoSalud === 'bueno' && '🟡'}
                                                {seguimiento.estadoSalud === 'regular' && '🟠'}
                                                {seguimiento.estadoSalud === 'malo' && '🔴'}
                                                {seguimiento.estadoSalud === 'critico' && '⛔'}
                                            </Box>
                                        }
                                        sx={{
                                            '& .MuiOutlinedInput-notchedOutline': {
                                                borderColor: 'rgba(0, 0, 0, 0.23)',
                                            },
                                            '&:hover .MuiOutlinedInput-notchedOutline': {
                                                borderColor: 'primary.main',
                                            },
                                            '& .MuiSelect-select': {
                                                minWidth: '120px'
                                            }
                                        }}
                                    >
                                        <MenuItem value="excelente" sx={{ minWidth: '120px' }}>Excelente</MenuItem>
                                        <MenuItem value="bueno" sx={{ minWidth: '120px' }}>Bueno</MenuItem>
                                        <MenuItem value="regular" sx={{ minWidth: '120px' }}>Regular</MenuItem>
                                        <MenuItem value="malo" sx={{ minWidth: '120px' }}>Malo</MenuItem>
                                        <MenuItem value="critico" sx={{ minWidth: '120px' }}>Crítico</MenuItem>
                                    </Select>
                                </FormControl>
                            </Grid>

                            {/* Fecha de Seguimiento */}
                            <Grid item xs={12}>
                                <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={esLocale}>
                                    <DatePicker
                                        label="Fecha de Seguimiento"
                                        value={seguimiento.fecha}
                                        onChange={handleFechaChange}
                                        renderInput={(params) => (
                                            <TextField 
                                                {...params} 
                                                fullWidth 
                                                required
                                                InputProps={{
                                                    ...params.InputProps,
                                                    startAdornment: (
                                                        <Box sx={{ mr: 1, color: 'text.secondary' }}>📅</Box>
                                                    )
                                                }}
                                                sx={{
                                                    '& .MuiOutlinedInput-root': {
                                                        '&:hover fieldset': {
                                                            borderColor: 'primary.main',
                                                        },
                                                    },
                                                }}
                                            />
                                        )}
                                    />
                                </LocalizationProvider>
                            </Grid>

                            {/* Comentarios */}
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="Comentarios"
                                    name="comentarios"
                                    multiline
                                    rows={4}
                                    value={seguimiento.comentarios}
                                    onChange={handleSeguimientoChange}
                                    placeholder="Ingrese observaciones sobre el estado del ave..."
                                    InputProps={{
                                        startAdornment: <Box sx={{ mr: 1, color: 'text.secondary' }}>📝</Box>
                                    }}
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            '&:hover fieldset': {
                                                borderColor: 'primary.main',
                                            },
                                        },
                                    }}
                                />
                            </Grid>
                        </Grid>
                    </Box>
                </DialogContent>

                <DialogActions sx={{ 
                    px: 3, 
                    py: 2, 
                    bgcolor: 'grey.50',
                    borderTop: '1px solid',
                    borderColor: 'divider'
                }}>
                    <Button 
                        onClick={handleCloseModal}
                        variant="outlined"
                        sx={{ 
                            mr: 1,
                            '&:hover': {
                                bgcolor: 'grey.100'
                            }
                        }}
                    >
                        Cancelar
                    </Button>
                    <Button 
                        onClick={handleSubmitSeguimiento}
                        variant="contained"
                        color="primary"
                        disabled={!seguimiento.peso || !seguimiento.estadoSalud}
                        startIcon={<BsClipboard2Pulse />}
                        sx={{
                            px: 3,
                            '&:hover': {
                                transform: 'translateY(-1px)',
                                boxShadow: 2
                            }
                        }}
                    >
                        Registrar Seguimiento
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Modal de Detalles */}
            <Dialog
                open={modalDetallesOpen}
                onClose={handleCloseDetalles}
                maxWidth="md"
                fullWidth
                PaperProps={{
                    sx: {
                        borderRadius: 2,
                        boxShadow: '0 8px 32px rgba(0,0,0,0.1)'
                    }
                }}
            >
                <DialogTitle sx={{ 
                    bgcolor: 'primary.main', 
                    color: 'white',
                    py: 2,
                    px: 3,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1
                }}>
                    <BsEye style={{ fontSize: '1.5rem' }} />
                    Detalles del Ave - {aveDetalles?.nombre}
                </DialogTitle>

                <DialogContent sx={{ p: 3 }}>
                    {loadingDetalles ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                            <CircularProgress />
                        </Box>
                    ) : aveDetalles ? (
                        <Box>
                            {/* Información básica del ave */}
                            <Paper sx={{ p: 2, mb: 3, bgcolor: 'grey.50' }}>
                                <Grid container spacing={2}>
                                    <Grid item xs={12} sm={6}>
                                        <Typography variant="subtitle1" color="text.secondary">
                                            Especie
                                        </Typography>
                                        <Typography variant="body1" gutterBottom>
                                            {aveDetalles.nombreEspecie || 'No especificada'}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={12} sm={6}>
                                        <Typography variant="subtitle1" color="text.secondary">
                                            Descripción
                                        </Typography>
                                        <Typography variant="body1" gutterBottom>
                                            {aveDetalles.descripcion || 'Sin descripción'}
                                        </Typography>
                                    </Grid>
                                </Grid>
                            </Paper>

                            {/* Historial de seguimientos */}
                            <Typography variant="h6" gutterBottom sx={{ mt: 3, mb: 2 }}>
                                Historial de Seguimientos
                            </Typography>
                            
                            {aveDetalles.seguimientos.length === 0 ? (
                                <Alert severity="info">
                                    No hay registros de seguimiento para esta ave
                                </Alert>
                            ) : (
                                <TableContainer component={Paper}>
                                    <Table>
                                        <TableHead>
                                            <TableRow>
                                                <TableCell>Fecha</TableCell>
                                                <TableCell>Peso (g)</TableCell>
                                                <TableCell>Estado</TableCell>
                                                <TableCell>Registrado por</TableCell>
                                                <TableCell>Comentarios</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {aveDetalles.seguimientos.map((seguimiento) => (
                                                <TableRow key={seguimiento.id}>
                                                    <TableCell>
                                                        {format(new Date(seguimiento.fechaSeguimiento), "PPP 'a las' HH:mm", { locale: es })}
                                                    </TableCell>
                                                    <TableCell>
                                                        {seguimiento.peso.toFixed(1)}
                                                    </TableCell>
                                                    <TableCell>
                                                        <Box sx={{ 
                                                            display: 'flex', 
                                                            alignItems: 'center', 
                                                            gap: 1,
                                                            color: getEstadoSaludColor(seguimiento.estadoSalud)
                                                        }}>
                                                            {getEstadoSaludIcon(seguimiento.estadoSalud)}
                                                            {seguimiento.estadoSalud.charAt(0).toUpperCase() + 
                                                             seguimiento.estadoSalud.slice(1)}
                                                        </Box>
                                                    </TableCell>
                                                    <TableCell>
                                                        {seguimiento.nombreUsuario}
                                                    </TableCell>
                                                    <TableCell>
                                                        {seguimiento.comentarios || '-'}
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            )}
                        </Box>
                    ) : (
                        <Alert severity="error">
                            No se pudieron cargar los detalles del ave
                        </Alert>
                    )}
                </DialogContent>

                <DialogActions sx={{ 
                    px: 3, 
                    py: 2, 
                    bgcolor: 'grey.50',
                    borderTop: '1px solid',
                    borderColor: 'divider'
                }}>
                    <Button 
                        onClick={handleCloseDetalles}
                        variant="outlined"
                        sx={{ 
                            '&:hover': {
                                bgcolor: 'grey.100'
                            }
                        }}
                    >
                        Cerrar
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default ListadoAves; 