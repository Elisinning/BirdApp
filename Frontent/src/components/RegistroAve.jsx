import React, { useState, useEffect } from 'react';
import { Box, Button, TextField, MenuItem, Typography, Paper, Alert, CircularProgress, Card, CardMedia } from '@mui/material';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const RegistroAve = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        nombre: '',
        descripcion: '',
        especieId: ''
    });
    const [especies, setEspecies] = useState([]);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(true);
    const [selectedEspecie, setSelectedEspecie] = useState(null);

    // Mapeo de especies a imágenes
    const especieImages = {
        'Gallina Criolla': 'https://i.postimg.cc/T3m3BBfP/gallina-criolla.jpg',
        'Pollo Semicriollo': 'https://i.postimg.cc/CKsLxDZT/pollo-semicriollo.webp'
    };

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/');
            return;
        }
        cargarEspecies();
    }, [navigate]);

    const cargarEspecies = async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            console.error('No hay token disponible');
            navigate('/');
            return;
        }

        try {
            setLoading(true);
            const response = await axios.get('  http://localhost:8080/especies/registro-aves', {
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
                }
            });
            
            if (response.data && Array.isArray(response.data)) {
                setEspecies(response.data);
            } else {
                setEspecies([]);
            }
        } catch (error) {
            console.error('Error al obtener especies:', error);
            setEspecies([]);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        
        if (name === 'especieId') {
            const especieId = parseInt(value);
            const especieSeleccionada = especies.find(especie => especie.id === especieId);
            setSelectedEspecie(especieSeleccionada);
        }
        
        setFormData(prevState => ({
            ...prevState,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!formData.especieId || formData.especieId === '') {
            setError('Debe seleccionar una especie');
            return;
        }

        const token = localStorage.getItem('token');
        if (!token) {
            console.error('No hay token disponible');
            navigate('/');
            return;
        }

        const especieId = parseInt(formData.especieId);
        if (isNaN(especieId)) {
            setError('El ID de la especie no es válido');
            return;
        }

        const datosAve = {
            nombre: formData.nombre,
            descripcion: formData.descripcion || '',
            especieId: especieId
        };

        try {
            const response = await axios.post('http://localhost:8080/aves', datosAve, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.status === 200 || response.status === 201) {
                setSuccess('Ave registrada exitosamente');
                setFormData({
                    nombre: '',
                    descripcion: '',
                    especieId: ''
                });
                setSelectedEspecie(null);
            }
        } catch (error) {
            console.error('Error al registrar ave:', error);
            if (error.response) {
                if (error.response.data && typeof error.response.data === 'string') {
                    setError(error.response.data);
                } else if (error.response.data && error.response.data.message) {
                    setError(error.response.data.message);
                } else {
                    setError('Error al registrar el ave. Por favor, intente nuevamente.');
                }
            } else {
                setError('Error de conexión. Por favor, intente nuevamente.');
            }
        }
    };

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '200px' }}>
                <Typography>Cargando especies...</Typography>
            </Box>
        );
    }

    return (
        <Box sx={{ maxWidth: 1000, mx: 'auto', mt: 4, p: 2 }}>
            <Paper elevation={3} sx={{ p: 4 }}>
                <Typography variant="h5" component="h2" gutterBottom align="center" sx={{ mb: 4 }}>
                    Registrar Nueva Ave
                </Typography>

                {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
                {success && <Alert severity="success" sx={{ mb: 3 }}>{success}</Alert>}

                {loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                        <CircularProgress />
                    </Box>
                ) : (
                    <Box sx={{ display: 'flex', gap: 4 }}>
                        {/* Formulario */}
                        <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 3, flex: 1 }}>
                            <TextField
                                label="Nombre del Ave"
                                name="nombre"
                                value={formData.nombre}
                                onChange={handleChange}
                                required
                                fullWidth
                                variant="outlined"
                                size="medium"
                            />

                            <TextField
                                select
                                label="Especie"
                                name="especieId"
                                value={formData.especieId}
                                onChange={handleChange}
                                required
                                fullWidth
                                variant="outlined"
                                size="medium"
                                error={especies.length === 0}
                                helperText={especies.length === 0 ? "No hay especies disponibles" : ""}
                            >
                                <MenuItem value="">
                                    <em>Seleccione una especie</em>
                                </MenuItem>
                                {Array.isArray(especies) && especies.map((especie) => (
                                    <MenuItem key={especie.id} value={especie.id}>
                                        {especie.nombreComun} ({especie.nombreCientifico})
                                    </MenuItem>
                                ))}
                            </TextField>

                            <TextField
                                label="Descripción"
                                name="descripcion"
                                value={formData.descripcion}
                                onChange={handleChange}
                                multiline
                                rows={4}
                                fullWidth
                                variant="outlined"
                                size="medium"
                            />

                            <Button 
                                type="submit" 
                                variant="contained" 
                                color="primary" 
                                size="large"
                                sx={{ mt: 2, py: 1.5 }}
                                disabled={especies.length === 0}
                            >
                                Registrar Ave
                            </Button>
                        </Box>

                        {/* Imagen de la especie seleccionada */}
                        {selectedEspecie && especieImages[selectedEspecie.nombreComun] && (
                            <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                <Typography variant="h6" gutterBottom>
                                    {selectedEspecie.nombreComun}
                                </Typography>
                                <Card sx={{ maxWidth: 400, width: '100%' }}>
                                    <CardMedia
                                        component="img"
                                        height="300"
                                        image={especieImages[selectedEspecie.nombreComun]}
                                        alt={selectedEspecie.nombreComun}
                                        sx={{ objectFit: 'cover' }}
                                    />
                                </Card>
                                <Typography variant="body2" color="text.secondary" sx={{ mt: 2, textAlign: 'center' }}>
                                    {selectedEspecie.descripcion}
                                </Typography>
                            </Box>
                        )}

                        {/* Fallback cuando no hay imagen */}
                        {selectedEspecie && !especieImages[selectedEspecie.nombreComun] && (
                            <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                <Typography variant="h6" gutterBottom>
                                    {selectedEspecie.nombreComun}
                                </Typography>
                                <Box sx={{ 
                                    width: 400, 
                                    height: 300, 
                                    bgcolor: 'grey.200', 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    justifyContent: 'center',
                                    borderRadius: 1
                                }}>
                                    <Typography variant="body1" color="text.secondary">
                                        No hay imagen disponible para esta especie
                                    </Typography>
                                </Box>
                                <Typography variant="body2" color="text.secondary" sx={{ mt: 2, textAlign: 'center' }}>
                                    {selectedEspecie.descripcion}
                                </Typography>
                            </Box>
                        )}
                    </Box>
                )}
            </Paper>
        </Box>
    );
};

export default RegistroAve; 