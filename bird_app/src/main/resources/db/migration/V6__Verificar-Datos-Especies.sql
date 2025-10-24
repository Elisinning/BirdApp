-- Verificar y corregir datos de especies
-- Primero, eliminar datos existentes para evitar duplicados
DELETE FROM especies;

-- Insertar los datos nuevamente
INSERT INTO especies (nombre_cientifico, nombre_comun, descripcion) VALUES
('Passer domesticus', 'Gorrión común', 'Ave pequeña y común en zonas urbanas, con plumaje marrón y gris.'),
('Turdus merula', 'Mirlo común', 'Ave de plumaje negro en los machos y marrón en las hembras, conocida por su canto melodioso.'),
('Carduelis carduelis', 'Jilguero europeo', 'Ave pequeña con plumaje colorido, especialmente en la cara roja y alas amarillas.'),
('Cyanistes caeruleus', 'Herrerillo común', 'Ave pequeña con plumaje azul y amarillo, muy activa en jardines y bosques.'),
('Parus major', 'Carbonero común', 'Ave de plumaje amarillo y negro, común en bosques y jardines.'),
('Erithacus rubecula', 'Petirrojo europeo', 'Ave pequeña con pecho rojo característico, muy común en jardines.'),
('Fringilla coelebs', 'Pinzón vulgar', 'Ave de plumaje variado, con machos más coloridos que hembras.'),
('Sturnus vulgaris', 'Estornino pinto', 'Ave de plumaje negro con manchas blancas, conocida por sus bandadas.'),
('Columba livia', 'Paloma bravía', 'Ave urbana común, antepasada de las palomas domésticas.'),
('Corvus corax', 'Cuervo grande', 'Ave grande de plumaje negro, conocida por su inteligencia.'); 