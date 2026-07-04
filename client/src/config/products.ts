export interface Product {
  id: string;
  name: string;
  price: number;
  deliveryStages: string[];
  category: 'fija' | 'removible';
  cadCam?: boolean;
}

export const PRODUCTS: Product[] = [
  // PRÓTESIS FIJAS
  {
    id: "fija-coronas-metal-acrilico",
    name: "Coronas en Metal Acrílico",
    price: 25.00,
    deliveryStages: ["Prueba en cera: 3 días", "Terminado: 4 días"],
    category: "fija"
  },
  {
    id: "fija-coronas-acrilicas",
    name: "Coronas Acrílicas",
    price: 15.00,
    deliveryStages: ["Prueba en cera: 2 días", "Terminado: 4 días"],
    category: "fija"
  },
  {
    id: "fija-coronas-acrilicas-provisionales",
    name: "Coronas Acrílicas Provisionales",
    price: 5.00,
    deliveryStages: ["Prueba en cera: 1 día", "Terminado: 4 días"],
    category: "fija"
  },
  {
    id: "fija-coronas-cemocero",
    name: "Coronas en Cemocero",
    price: 35.00,
    deliveryStages: ["Prueba en cera: 2 días", "Terminado: 4 días"],
    category: "fija"
  },
  {
    id: "fija-coronas-metalicas",
    name: "Coronas Metálicas",
    price: 20.00,
    deliveryStages: ["Prueba en cera: 2 días", "Terminado: 4 días"],
    category: "fija"
  },
  {
    id: "fija-carillas-zirconio",
    name: "Carillas en Zirconio",
    price: 60.00,
    deliveryStages: ["Prueba en cera: 4 días", "Terminado: 4 días"],
    category: "fija"
  },
  {
    id: "fija-carillas-emax",
    name: "Carillas en E-Max",
    price: 60.00,
    deliveryStages: ["Prueba en cera: 4 días", "Terminado: 4 días"],
    category: "fija"
  },
  {
    id: "fija-carillas-ceromero",
    name: "Carillas en Ceromero",
    price: 40.00,
    deliveryStages: ["Prueba en cera: 3 días", "Terminado: 4 días"],
    category: "fija"
  },
  {
    id: "fija-incrustaciones-ceromero",
    name: "Incrustaciones en Ceromero",
    price: 25.00,
    deliveryStages: ["Prueba en cera: 2 días", "Terminado: 4 días"],
    category: "fija"
  },
  {
    id: "fija-incrustaciones-metal",
    name: "Incrustaciones en Metal",
    price: 15.00,
    deliveryStages: ["Prueba en cera: 2 días", "Terminado: 4 días"],
    category: "fija"
  },
  {
    id: "fija-incrustaciones-zirconio",
    name: "Incrustaciones en Zirconio",
    price: 50.00,
    deliveryStages: ["Prueba en cera: 4 días", "Terminado: 4 días"],
    category: "fija"
  },
  {
    id: "fija-pernos-metalicos",
    name: "Pernos Metálicos",
    price: 10.00,
    deliveryStages: ["Prueba en cera: 2 días", "Terminado: 4 días"],
    category: "fija"
  },
  {
    id: "fija-encerado-diagnostico",
    name: "Encerado de Diagnóstico de 1 - 6 Piezas",
    price: 30.00,
    deliveryStages: ["Prueba en cera: 2 días", "Terminado: 4 días"],
    category: "fija"
  },
  // CAD-CAM PRÓTESIS FIJAS
  {
    id: "fija-coronas-metal-porcelana-cadcam",
    name: "Coronas en Metal Porcelana",
    price: 40.00,
    deliveryStages: ["Prueba en metal: 3 días", "Prueba en porcelana: 4 días", "Brillo 24 horas después de la prueba"],
    category: "fija",
    cadCam: true
  },
  {
    id: "fija-coronas-zirconio-cadcam",
    name: "Coronas en Zirconio",
    price: 65.00,
    deliveryStages: ["Prueba en cofia: 3 días", "Prueba en porcelana: 4 días", "Brillo 24 horas después de la prueba"],
    category: "fija",
    cadCam: true
  },
  {
    id: "fija-implantes-zirconio-cadcam",
    name: "Implantes en Zirconio",
    price: 80.00,
    deliveryStages: ["Prueba en zirconio: 3 días", "Brillo 24 horas después de la prueba"],
    category: "fija",
    cadCam: true
  },
  {
    id: "fija-implante-metal-porcelana-cadcam",
    name: "Implante en Metal Porcelana",
    price: 55.00,
    deliveryStages: ["Prueba en porcelana: 4 días", "Brillo 24 horas después de la prueba"],
    category: "fija",
    cadCam: true
  },
  {
    id: "fija-coronas-disilicato-emax-cadcam",
    name: "Coronas en Disilicato de Litio E-max",
    price: 65.00,
    deliveryStages: ["Prueba: 3 días", "Terminado: 4 días"],
    category: "fija",
    cadCam: true
  },
  {
    id: "fija-abutments-zirconio-cadcam",
    name: "Abutments de Zirconio",
    price: 60.00,
    deliveryStages: ["Terminado: 3 días"],
    category: "fija",
    cadCam: true
  },
  {
    id: "fija-coronas-implantes-abutments-cadcam",
    name: "Coronas para Implantes sobre Abutments",
    price: 45.00,
    deliveryStages: ["Prueba en metal: 3 días", "Prueba en porcelana: 4 días", "Brillo 24 horas después de la prueba"],
    category: "fija",
    cadCam: true
  },

  // PRÓTESIS REMOVIBLES
  {
    id: "removible-placas-totales",
    name: "Placas Totales",
    price: 45.00,
    deliveryStages: ["Prueba en cera: 3 días", "Terminado: 2 días después de la prueba"],
    category: "removible"
  },
  {
    id: "removible-placas-parciales",
    name: "Placas Parciales",
    price: 40.00,
    deliveryStages: ["Prueba en cera: 3 días", "Terminado: 4 días después de la prueba"],
    category: "removible"
  },
  {
    id: "removible-placas-valplast",
    name: "Placas Valplast",
    price: 80.00,
    deliveryStages: ["Prueba en cera: 3 días", "Terminado: 2 días después de la prueba"],
    category: "removible"
  },
  {
    id: "removible-cromo-cobalto",
    name: "Cromo Cobalto",
    price: 90.00,
    deliveryStages: ["Prueba en esqueleto metálico con dientes en cera: 4 días", "Terminado: 2 días después de la prueba"],
    category: "removible"
  },
  {
    id: "removible-rebase-totales-acrilicas",
    name: "Rebase en Prótesis Totales Acrílicas",
    price: 15.00,
    deliveryStages: ["Terminado: 2 días"],
    category: "removible"
  },
  {
    id: "removible-akers-cromo-cobalto",
    name: "Akers en Cromo Cobalto",
    price: 35.00,
    deliveryStages: ["Terminado: 3 días"],
    category: "removible"
  },
  {
    id: "removible-akers-valplast",
    name: "Akers en Valplast",
    price: 35.00,
    deliveryStages: ["Terminado: 4 días"],
    category: "removible"
  },
  {
    id: "removible-ortodoncia",
    name: "Ortodoncia",
    price: 35.00,
    deliveryStages: ["Terminado: 3 días"],
    category: "removible"
  },
  {
    id: "removible-mantenedor-espacio",
    name: "Mantenedor de Espacio",
    price: 25.00,
    deliveryStages: ["Terminado: 3 días"],
    category: "removible"
  },
  {
    id: "removible-klammt",
    name: "Klammt",
    price: 75.00,
    deliveryStages: ["Terminado: 4 días"],
    category: "removible"
  },
  {
    id: "removible-hyrax",
    name: "Hyrax",
    price: 75.00,
    deliveryStages: ["Terminado: 4 días"],
    category: "removible"
  }
];
