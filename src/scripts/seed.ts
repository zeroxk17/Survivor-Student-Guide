import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import Restaurant from '../models/Restaurant';
import Review from '../models/Review';

// Cargar variables de entorno del archivo .env del proyecto
dotenv.config({ path: path.join(__dirname, '../../.env') });

const seedData = async () => {
  const mongoURI = process.env.MONGODB_URI;
  if (!mongoURI) {
    console.error('Error: MONGODB_URI no está definido en el archivo .env');
    process.exit(1);
  }

  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(mongoURI);
    console.log('✅ Connection established.');

    // 1. Obtener restaurantes existentes
    let restaurants = await Restaurant.find();
    console.log(`Found ${restaurants.length} restaurants in the database.`);

    // 2. Si no hay restaurantes, creamos algunos de prueba
    if (restaurants.length === 0) {
      console.log('No restaurants found. Creating some sample restaurants...');
      const sampleRestaurants = [
        {
          nombre: 'Tacos El Güero',
          precio: '$',
          distancia: 0.5,
          tipo_comida: 'Mexicana',
          coordenadas: { lat: 19.4326, lng: -99.1332 },
          horario_atencion: 'Lun-Sáb 12:00 - 23:00',
          imagen_restaurante: 'https://i.ibb.co/b57gpvrJ/Whats-App-Image-2026-06-09-at-7-03-47-PM-1.jpg',
          menu: [
            { platillo: 'Taco al Pastor', precio_platillo: 15, descripcion: 'Taco clásico con piña y cilantro' },
            { platillo: 'Gringa de Pastor', precio_platillo: 45, descripcion: 'Tortilla de harina con queso y carne al pastor' }
          ]
        },
        {
          nombre: 'Pizzería Roma',
          precio: '$$',
          distancia: 1.2,
          tipo_comida: 'Italiana',
          coordenadas: { lat: 19.4400, lng: -99.1400 },
          horario_atencion: 'Lun-Dom 13:00 - 22:00',
          imagen_restaurante: 'https://i.ibb.co/Fq0K86M1/Whats-App-Image-2026-06-09-at-6-49-08-PM.jpg',
          menu: [
            { platillo: 'Pizza Margarita Familiar', precio_platillo: 180, descripcion: 'Queso mozzarella, tomate y albahaca' },
            { platillo: 'Espagueti a la Boloñesa', precio_platillo: 95, descripcion: 'Pasta clásica con salsa de carne' }
          ]
        },
        {
          nombre: 'Bistró Universitario',
          precio: '$$$',
          distancia: 2.0,
          tipo_comida: 'Fusión / Gourmet',
          coordenadas: { lat: 19.4200, lng: -99.1200 },
          horario_atencion: 'Mar-Dom 14:00 - 23:00',
          imagen_restaurante: 'https://i.ibb.co/Fkt2KyRJ/Whats-App-Image-2026-06-09-at-6-49-08-PM-1.jpg',
          menu: [
            { platillo: 'Salmón Grillado', precio_platillo: 280, descripcion: 'Salmón con ensalada de quinoa' },
            { platillo: 'Copa de Vino Tinto', precio_platillo: 85, descripcion: 'Vino de la casa' }
          ]
        }
      ];

      restaurants = await Restaurant.create(sampleRestaurants);
      console.log(`✅ Created ${restaurants.length} sample restaurants.`);
    }

    // 3. Generar reseñas para cada restaurante
    console.log('Generating sample reviews...');

    const resenasEstudiantes = [
      {
        usuario: 'Valeria Gómez',
        comentario: 'Excelente sabor, los tacos al pastor son los mejores de la zona universitaria. Muy económicos y llenadores.'
      },
      {
        usuario: 'Carlos Ruiz',
        comentario: 'El servicio es un poco lento en la hora pico (de 2 a 4 pm), pero la comida vale totalmente la pena. Muy recomendado.'
      },
      {
        usuario: 'Ana Martínez',
        comentario: 'Los precios son súper accesibles para los estudiantes. Siempre tienen agua de sabor bien fría. Mi lugar diario.'
      },
      {
        usuario: 'Diego Torres',
        comentario: 'Una de las mejores opciones cerca de la facultad. La atención es rápida y el ambiente es muy amigable.'
      },
      {
        usuario: 'Sofía López',
        comentario: 'La pizza de pepperoni de aquí está deliciosa. Tienen una gran promoción estudiantil los días martes.'
      },
      {
        usuario: 'Eduardo Herrera',
        comentario: 'Un buen ambiente para ir a almorzar y platicar. Los precios están súper bien y la porción es bastante generosa.'
      }
    ];

    const reviewsToCreate: any[] = [];

    // Distribuimos las reseñas de forma aleatoria/secuencial entre los restaurantes
    restaurants.forEach((restaurant, index) => {
      // Le asignamos 2 o 3 reseñas a cada uno
      const numReviews = 2 + (index % 2); // 2 o 3 reseñas
      for (let i = 0; i < numReviews; i++) {
        const reviewTemplate = resenasEstudiantes[(index * 2 + i) % resenasEstudiantes.length];
        
        // Creamos una fecha con desfases para simular histórico
        const fecha = new Date();
        fecha.setDate(fecha.getDate() - (index * 3 + i));

        reviewsToCreate.push({
          id_restaurante: restaurant._id,
          usuario: reviewTemplate.usuario,
          comentario: reviewTemplate.comentario,
          fecha: fecha
        });
      }
    });

    // Limpiamos reseñas anteriores para evitar acumulación excesiva
    console.log('Clearing old reviews...');
    const deleteResult = await Review.deleteMany({});
    console.log(`Deleted ${deleteResult.deletedCount} old reviews.`);

    // Insertar nuevas reseñas
    const createdReviews = await Review.create(reviewsToCreate);
    console.log(`✅ Successfully created ${createdReviews.length} sample reviews.`);

    console.log('\n--- Seed Summary ---');
    for (const rest of restaurants) {
      const count = createdReviews.filter(r => r.id_restaurante.toString() === rest._id.toString()).length;
      console.log(`- Restaurant "${rest.nombre}" (${rest.precio}): ${count} reviews generated.`);
    }

  } catch (error) {
    console.error('❌ Error executing seed script:', error);
  } finally {
    await mongoose.disconnect();
    console.log('MongoDB connection closed.');
  }
};

seedData();
