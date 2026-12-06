-- Cartas iniciales de Cecy, transcritas de las fotos del menú impreso.
-- Quedan a nombre del superadmin, sin publicar y con precio 0: faltan los precios.
do $$
declare v_owner uuid; v_neg uuid; v_cat uuid;
begin
  select id into v_owner from public.perfiles where rol = 'superadmin' order by creado_en limit 1;
  insert into public.negocios (owner, slug, nombre, tipo, titulo1, texto, publicado) values (v_owner, 'el-punto-de-cecy', 'El Punto De Cecy', 'Comidas rápidas', 'Bienvenidos', 'Para nosotros es un gusto atenderlos.', false) returning id into v_neg;
  insert into public.categorias (negocio_id, nombre, icono, combo, orden) values (v_neg, 'Hamburguesas', 'hamburguesa', 'plato', 0) returning id into v_cat;
  insert into public.platos (categoria_id, nombre, descripcion, precio, orden) values
    (v_cat, 'Sencilla', 'Pan artesanal, 150 g de carne, lechuga, tomate, cebolla grillé, papa ripio, tocineta, queso doble crema y salsas.', 0, 0),
    (v_cat, 'Tradicional con papas', 'Pan artesanal, 150 g de carne, lechuga, tomate, cebolla grillé, papa ripio, tocineta, queso doble crema y salsas.', 0, 1),
    (v_cat, 'Doble carne con papas', 'Pan artesanal, 300 g de carne, lechuga, tomate, cebolla grillé, papa ripio, tocineta, doble porción de queso y salsas.', 0, 2),
    (v_cat, 'Mixta con papas', 'Pan artesanal, 150 g de carne, 150 g de pollo, lechuga, tomate, cebolla grillé, papa ripio, tocineta, queso doble crema y salsas.', 0, 3),
    (v_cat, 'Gratinada con papas', 'Pan artesanal, 150 g de carne, lechuga, tomate, cebolla grillé, papa ripio, tocineta y queso gratinado.', 0, 4);
  insert into public.categorias (negocio_id, nombre, icono, combo, orden) values (v_neg, 'Perros calientes', 'perro', 'plato', 1) returning id into v_cat;
  insert into public.platos (categoria_id, nombre, descripcion, precio, orden) values
    (v_cat, 'Sencillo', 'Pan de perro artesanal, salchicha americana, papa ripio, tocineta, queso doble crema y salsas.', 0, 0),
    (v_cat, 'Gratinado', 'Pan de perro artesanal, salchicha americana, papa ripio, tocineta, doble queso doble crema, maíz, huevo de codorniz y salsas.', 0, 1),
    (v_cat, 'Suizo', 'Pan de perro artesanal, salchicha suiza, papa ripio, tocineta, queso doble crema y salsas.', 0, 2);
  insert into public.categorias (negocio_id, nombre, icono, combo, orden) values (v_neg, 'Salchipapas', 'papas', 'plato', 2) returning id into v_cat;
  insert into public.platos (categoria_id, nombre, descripcion, precio, orden) values
    (v_cat, 'Salchipapa tradicional', 'Papa a la francesa, salchicha Zenú, queso doble crema, salsas y huevo de codorniz.', 0, 0),
    (v_cat, 'Salchipapa clásica', 'Papa a la francesa, salchicha Zenú, queso doble crema, salsas y huevo de codorniz.', 0, 1),
    (v_cat, 'Salchicarne', 'Papa a la francesa, carne de res, salchicha ranchera, queso doble crema, salsas y huevo de codorniz.', 0, 2),
    (v_cat, 'Salchipollo', 'Papa a la francesa, pechuga, salchicha ranchera, queso doble crema, salsas y huevo de codorniz.', 0, 3);
  insert into public.categorias (negocio_id, nombre, icono, combo, orden) values (v_neg, 'Mazorcadas', 'mazorca', 'plato', 3) returning id into v_cat;
  insert into public.platos (categoria_id, nombre, descripcion, precio, orden) values
    (v_cat, 'Mazorcada', 'Papa a la francesa, carne de res, pechuga, maíz, queso doble crema, salchicha Zenú, salsas y huevos de codorniz.', 0, 0);
  insert into public.categorias (negocio_id, nombre, icono, combo, orden) values (v_neg, 'Patacona', 'platano', 'plato', 4) returning id into v_cat;
  insert into public.platos (categoria_id, nombre, descripcion, precio, orden) values
    (v_cat, 'Patacona clásica', 'Plátano, salchicha ranchera, pollo desmechado, carne de hamburguesa, maíz y queso doble crema.', 0, 0),
    (v_cat, 'Patacona especial', 'Doble plátano, carne de hamburguesa, pollo desmechado, tocineta, salchicha ranchera y salchicha suiza.', 0, 1);
  insert into public.negocios (owner, slug, nombre, tipo, titulo1, texto, publicado) values (v_owner, 'el-rinconcito-cecy', 'El Rinconcito Cecy', 'Restaurante', 'Bienvenidos', 'Para nosotros es un gusto atenderlos.', false) returning id into v_neg;
  insert into public.categorias (negocio_id, nombre, icono, combo, orden) values (v_neg, 'Platos fuertes', 'plato', 'plato', 0) returning id into v_cat;
  insert into public.platos (categoria_id, nombre, descripcion, precio, orden) values
    (v_cat, 'Pechuga', 'A la plancha gratinada: pechuga, papa criolla, patacones y ensalada.', 0, 0),
    (v_cat, 'Lomo de cerdo (medio)', 'Carne de cerdo en salsa tradicional, papa criolla y arroz.', 0, 1),
    (v_cat, 'Lomo de cerdo (completo)', 'Carne de cerdo en salsa tradicional, papa criolla y arroz.', 0, 2),
    (v_cat, 'Salvajada (medio)', 'Papas a la francesa, carne de res, pechuga, maíz, lechuga, queso doble crema, tocineta, salsas y huevos de codorniz.', 0, 3),
    (v_cat, 'Salvajada (completo)', 'Papas a la francesa, carne de res, pechuga, maíz, lechuga, queso doble crema, tocineta, salsas y huevos de codorniz.', 0, 4),
    (v_cat, 'Carne a la plancha', 'Completo: carne de res, arroz, papas a la francesa, ensalada tradicional y aguacate.', 0, 5),
    (v_cat, 'Costilla BBQ (medio)', 'Costillas de cerdo en salsa BBQ, papas a la francesa, ensalada tradicional y arroz (opcional).', 0, 6),
    (v_cat, 'Costilla BBQ (completo)', 'Costillas de cerdo en salsa BBQ, papas a la francesa, ensalada tradicional y arroz (opcional).', 0, 7),
    (v_cat, 'Churrasco', 'Carne de res, papas a la francesa y ensalada tradicional.', 0, 8);
  insert into public.categorias (negocio_id, nombre, icono, combo, orden) values (v_neg, 'Caldos', 'sopa', '', 1) returning id into v_cat;
  insert into public.platos (categoria_id, nombre, descripcion, precio, orden) values
    (v_cat, 'Caldo de huevo sencillo', '', 0, 0),
    (v_cat, 'Caldo de huevo doble', '', 0, 1),
    (v_cat, 'Caldo de menudencias', '', 0, 2),
    (v_cat, 'Caldo mixto', '', 0, 3);
  insert into public.categorias (negocio_id, nombre, icono, combo, orden) values (v_neg, 'Bebidas', 'bebida', 'bebida', 2) returning id into v_cat;
  insert into public.platos (categoria_id, nombre, descripcion, precio, orden) values
    (v_cat, 'Milo frío', '', 0, 0),
    (v_cat, 'Milo caliente', '', 0, 1),
    (v_cat, 'Granizado de café', '', 0, 2),
    (v_cat, 'Gaseosa personal', '', 0, 3),
    (v_cat, 'Gaseosa 1.5 L', '', 0, 4),
    (v_cat, 'Jugo natural personal', '', 0, 5),
    (v_cat, 'Jarra de jugo natural', '', 0, 6),
    (v_cat, 'Jarra de limonada', 'Panela con limón.', 0, 7),
    (v_cat, 'Jugo natural personal en leche', '', 0, 8),
    (v_cat, 'Jarra de jugo en leche', '', 0, 9);
end $$;
