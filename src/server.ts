import app from './app';

const PORT: number = parseInt(process.env.PORT ?? '3000', 10);

app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
  console.log(`🌍 Entorno: ${process.env.NODE_ENV ?? 'development'}`);
  console.log(`📖 Endpoints disponibles:`);
  console.log(`   GET    /restaurantes`);
  console.log(`   GET    /restaurantes?precio=$|$$|$$$`);
  console.log(`   POST   /restaurantes/:id_restaurante/resenas`);
  console.log(`   GET    /restaurantes/:id_restaurante/resenas`);
  console.log(`   GET    /health`);
});
