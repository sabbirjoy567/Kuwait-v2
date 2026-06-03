import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST() {
  try {
    const existingCategories = await db.category.count()
    if (existingCategories > 0) {
      return NextResponse.json({ message: 'Database already seeded', skipped: true })
    }

    const admin = await db.user.create({
      data: {
        email: 'admin@mazaya.kw',
        password: 'admin123',
        name: 'Khalid Al-Sabah',
        phone: '+965 9000 0001',
        role: 'admin',
        address: 'Al Hamra Tower, Sharq',
        city: 'Kuwait City',
      },
    })

    const customer = await db.user.create({
      data: {
        email: 'ahmed@example.com',
        password: 'customer123',
        name: 'Ahmed Hassan',
        phone: '+965 9876 5432',
        role: 'customer',
        address: 'Block 12, Street 5, Salmiya',
        city: 'Salmiya',
      },
    })

    const categories = await Promise.all([
      db.category.create({ data: { name: 'Shawarma', slug: 'shawarma', image: '/images/cat-shawarma.png', description: 'Fresh wraps & plates', sortOrder: 1 } }),
      db.category.create({ data: { name: 'Kebabs', slug: 'kebabs', image: '/images/cat-kebabs.png', description: 'Grilled to perfection', sortOrder: 2 } }),
      db.category.create({ data: { name: 'Hummus & Dips', slug: 'hummus-dips', image: '/images/cat-hummus.png', description: 'Creamy & flavorful', sortOrder: 3 } }),
      db.category.create({ data: { name: 'Falafel', slug: 'falafel', image: '/images/cat-falafel.png', description: 'Crispy & delicious', sortOrder: 4 } }),
      db.category.create({ data: { name: 'Grills', slug: 'grills', image: '/images/cat-grills.png', description: 'Charcoal grilled meats', sortOrder: 5 } }),
      db.category.create({ data: { name: 'Appetizers', slug: 'appetizers', image: '/images/cat-appetizers.png', description: 'Start your meal right', sortOrder: 6 } }),
      db.category.create({ data: { name: 'Desserts', slug: 'desserts', image: '/images/cat-desserts.png', description: 'Sweet endings', sortOrder: 7 } }),
      db.category.create({ data: { name: 'Beverages', slug: 'beverages', image: '/images/cat-beverages.png', description: 'Refreshing drinks', sortOrder: 8 } }),
    ])

    const [shawarma, kebabs, hummus, falafel, grills, appetizers, desserts, beverages] = categories

    const products = await Promise.all([
      db.product.create({ data: { name: 'Chicken Shawarma Plate', slug: 'chicken-shawarma-plate', description: 'Tender chicken shawarma served with garlic sauce, pickles, and Arabic bread', longDescription: 'Our signature Chicken Shawarma Plate features tender, juicy chicken that has been marinated overnight in a special blend of Middle Eastern spices including cumin, paprika, turmeric, and cardamom. The chicken is slow-roasted on a vertical rotisserie for hours, resulting in perfectly crispy edges and moist, flavorful meat. Served with our homemade garlic sauce (toum), tangy pickles, fresh vegetables, and warm Arabic bread. This is our most popular dish and a favorite among our regular customers. Each plate comes with a generous portion that will leave you fully satisfied.', price: 3.5, comparePrice: 4.5, image: '/images/prod-shawarma-chicken.png', categoryId: shawarma.id, featured: true, rating: 4.8, reviewCount: 245 } }),
      db.product.create({ data: { name: 'Beef Shawarma Wrap', slug: 'beef-shawarma-wrap', description: 'Juicy beef shawarma wrapped in fresh bread with tahini and pickles', longDescription: 'Our Beef Shawarma Wrap is a masterpiece of flavor. Premium cuts of beef are marinated for 24 hours in a rich blend of spices, then slow-roasted to perfection on our traditional vertical spit. The thinly shaved beef is wrapped in freshly baked Arabic bread along with creamy tahini sauce, crunchy pickles, and a sprinkle of sumac. Every bite delivers a perfect balance of savory, tangy, and slightly spicy flavors. It is the ideal on-the-go meal that never compromises on taste or quality.', price: 2.75, image: '/images/prod-shawarma-chicken.png', categoryId: shawarma.id, featured: true, rating: 4.6, reviewCount: 189 } }),
      db.product.create({ data: { name: 'Shawarma Mixed Plate', slug: 'shawarma-mixed-plate', description: 'Best of both worlds - chicken and beef shawarma on one plate', longDescription: 'Cannot decide between chicken and beef? Our Mixed Shawarma Plate gives you the best of both worlds. A generous portion of our slow-roasted chicken and beef shawarma, served side by side with garlic sauce, tahini, fresh salad, pickles, and warm Arabic bread. The combination of two distinct flavor profiles on one plate makes this a favorite for sharing or for those who want the ultimate shawarma experience. Perfectly seasoned and grilled to perfection, every piece is a delight.', price: 4.5, comparePrice: 5.5, image: '/images/prod-shawarma-chicken.png', categoryId: shawarma.id, rating: 4.9, reviewCount: 312 } }),
      db.product.create({ data: { name: 'Beef Kebab Skewers', slug: 'beef-kebab-skewers', description: 'Premium beef kebab grilled over charcoal with special spices', longDescription: 'Our Beef Kebab Skewers are made from the finest cuts of beef, hand-seasoned with our secret blend of spices that includes black pepper, coriander, and a hint of cinnamon. Each skewer is grilled over real charcoal to achieve that authentic smoky flavor and perfect char on the outside while keeping the inside tender and juicy. Served with fluffy saffron rice, grilled tomatoes, and a side of fresh salad. These kebabs are a testament to the art of Middle Eastern grilling and are sure to become your new favorite.', price: 4.25, image: '/images/prod-kebab-beef.png', categoryId: kebabs.id, featured: true, rating: 4.7, reviewCount: 178 } }),
      db.product.create({ data: { name: 'Lamb Kebab Plate', slug: 'lamb-kebab-plate', description: 'Tender lamb kebab served with rice and grilled vegetables', longDescription: 'Experience the rich, succulent flavor of our Lamb Kebab Plate. We use only the finest young lamb, ground fresh daily and mixed with aromatic herbs and spices including parsley, onion, and seven-spice blend. Each kebab is shaped by hand and grilled over charcoal until perfectly cooked. Served on a bed of fragrant saffron rice alongside grilled vegetables and a cooling mint yogurt sauce. This dish embodies the rich culinary heritage of the region and is a must-try for any lamb lover.', price: 5.5, comparePrice: 6.5, image: '/images/prod-kebab-beef.png', categoryId: kebabs.id, rating: 4.9, reviewCount: 203 } }),
      db.product.create({ data: { name: 'Classic Hummus', slug: 'classic-hummus', description: 'Creamy chickpea dip with olive oil, paprika and fresh pita', longDescription: 'Our Classic Hummus is made fresh daily using only the finest ingredients. We start with premium chickpeas that are slow-cooked until perfectly tender, then blended with tahini, fresh lemon juice, garlic, and a touch of cumin. The result is an incredibly smooth and creamy dip that melts in your mouth. Topped with a generous drizzle of extra virgin olive oil, a sprinkle of paprika, and served with warm, freshly baked pita bread. It is the perfect starter, side dish, or snack any time of day.', price: 1.75, image: '/images/prod-hummus.png', categoryId: hummus.id, featured: true, rating: 4.8, reviewCount: 421 } }),
      db.product.create({ data: { name: 'Baba Ganoush', slug: 'baba-ganoush', description: 'Smoky eggplant dip with tahini and olive oil', longDescription: 'Our Baba Ganoush is a smoky, creamy delight that showcases the magic of simple ingredients. Fresh eggplants are charred over an open flame until the skin is blackened and the flesh is tender, imparting a deep smoky flavor. The roasted eggplant is then blended with tahini, garlic, lemon juice, and a drizzle of olive oil. Garnished with pomegranate seeds and fresh parsley, it is served with warm pita bread. This traditional Levantine dip is a must-try for anyone who appreciates authentic Middle Eastern flavors.', price: 2.0, image: '/images/prod-baba-ganoush.png', categoryId: hummus.id, rating: 4.5, reviewCount: 156 } }),
      db.product.create({ data: { name: 'Falafel Plate', slug: 'falafel-plate', description: 'Crispy falafel with tahini sauce, fresh salad and Arabic bread', longDescription: 'Our Falafel Plate features golden, crispy falafel balls made from scratch using dried chickpeas soaked overnight and blended with fresh herbs including parsley, cilantro, and dill. Each falafel is seasoned with cumin, coriander, and a touch of cayenne, then deep-fried to a perfect golden brown while keeping the inside moist and fluffy. Served with our creamy tahini sauce, a fresh salad of tomatoes, cucumbers, and onions, pickles, and warm Arabic bread. A satisfying and wholesome vegetarian meal.', price: 2.5, image: '/images/prod-falafel.png', categoryId: falafel.id, featured: true, rating: 4.6, reviewCount: 267 } }),
      db.product.create({ data: { name: 'Falafel Wrap', slug: 'falafel-wrap', description: 'Crispy falafel wrapped with fresh veggies and tahini', longDescription: 'Our Falafel Wrap combines the crunch of freshly fried falafel with the freshness of crisp vegetables, all wrapped in warm Arabic bread. The falafel is made from scratch daily using premium chickpeas and a blend of aromatic herbs. We add crunchy lettuce, ripe tomatoes, tangy pickles, and a generous drizzle of our signature tahini sauce. Finished with a sprinkle of sumac for that extra zing. It is the perfect handheld meal for those who want a delicious and satisfying vegetarian option on the go.', price: 1.75, comparePrice: 2.25, image: '/images/prod-falafel.png', categoryId: falafel.id, rating: 4.4, reviewCount: 198 } }),
      db.product.create({ data: { name: 'Mixed Grill Platter', slug: 'mixed-grill-platter', description: 'Assortment of chicken, lamb and beef grills served with rice', longDescription: 'The Mixed Grill Platter is our crown jewel, a grand feast featuring the best of our grill. It includes tender chicken tikka, succulent lamb kebab, flavorful beef kebab, and juicy lamb chops, all grilled over real charcoal to smoky perfection. Each piece is marinated in our special spice blends that bring out the natural flavors of the premium meats. Served on a bed of fragrant saffron rice with grilled tomatoes, onions, and a side of garlic sauce and tahini. This platter is perfect for sharing and is guaranteed to impress.', price: 8.5, comparePrice: 10.0, image: '/images/prod-mixed-grill.png', categoryId: grills.id, featured: true, rating: 4.9, reviewCount: 356 } }),
      db.product.create({ data: { name: 'Lamb Chops', slug: 'lamb-chops', description: 'Premium lamb chops grilled with herbs and spices', longDescription: 'Our Lamb Chops are sourced from the finest young lambs and are a true delicacy. Each chop is marinated in a blend of rosemary, thyme, garlic, and extra virgin olive oil, then grilled over charcoal to achieve a beautiful sear on the outside while remaining tender and juicy inside. Served with saffron rice, grilled vegetables, and a refreshing mint yogurt sauce. The combination of premium meat, expert seasoning, and careful grilling makes this dish an unforgettable dining experience that will keep you coming back for more.', price: 7.5, image: '/images/prod-lamb-chops.png', categoryId: grills.id, rating: 4.8, reviewCount: 145 } }),
      db.product.create({ data: { name: 'Chicken Tikka', slug: 'chicken-tikka', description: 'Marinated chicken tikka skewers with saffron rice', longDescription: 'Our Chicken Tikka features boneless chicken pieces marinated for hours in a vibrant blend of yogurt, saffron, ginger, garlic, and a special tikka spice mix. The marinated chicken is threaded onto skewers and grilled over charcoal until beautifully charred and incredibly juicy. Served with fluffy saffron rice, a side of mint chutney, and a fresh salad. The combination of the smoky char and the aromatic marinade creates a flavor explosion in every bite. It is one of our most popular items and a favorite among spice lovers.', price: 4.75, image: '/images/prod-chicken-tikka.png', categoryId: grills.id, rating: 4.7, reviewCount: 234 } }),
      db.product.create({ data: { name: 'Arabic Bread', slug: 'arabic-bread', description: 'Freshly baked traditional Arabic kuboos bread', longDescription: 'Our Arabic Bread, also known as Kuboos, is baked fresh throughout the day to ensure you always receive it warm and soft. Made from premium flour, water, salt, and a touch of yeast, this traditional flatbread is the perfect accompaniment to any Middle Eastern dish. Use it to scoop up hummus, wrap your shawarma, or simply enjoy it with olive oil and zaatar. Its soft, pillowy texture and slight char marks from the oven make every piece special. No Middle Eastern meal is complete without it.', price: 0.5, image: '/images/prod-bread.png', categoryId: appetizers.id, rating: 4.3, reviewCount: 567 } }),
      db.product.create({ data: { name: 'Kunafa', slug: 'kunafa', description: 'Traditional cheese kunafa with sweet syrup', longDescription: 'Our Kunafa is a showstopper dessert that celebrates the rich tradition of Middle Eastern sweets. Made with fine vermicelli pastry (kadaif) layered over a generous filling of stretchy akkawi cheese, then baked until the top is golden and crispy. Drenched in a fragrant sugar syrup infused with rose water and orange blossom water, each bite is a heavenly combination of crunchy, creamy, sweet, and aromatic. Garnished with crushed pistachios for an extra touch of luxury. Best served warm when the cheese is perfectly melty and stretchy.', price: 3.0, image: '/images/prod-kunafa.png', categoryId: desserts.id, featured: true, rating: 4.9, reviewCount: 289 } }),
      db.product.create({ data: { name: 'Baklava Assorted', slug: 'baklava-assorted', description: 'Premium assorted baklava pieces with pistachios', longDescription: 'Our Assorted Baklava is a luxurious collection of handcrafted Middle Eastern pastries. Each piece features layers of paper-thin phyllo dough, filled with premium nuts including pistachios, walnuts, and almonds, then baked to golden perfection and soaked in a delicate syrup of honey and rose water. The assortment includes classic diamond-cut pieces, finger rolls, and bird nests, each offering a unique texture and flavor profile. Garnished with crushed pistachios and served in an elegant presentation. Perfect for gifting, sharing, or treating yourself to something truly special.', price: 4.0, comparePrice: 5.0, image: '/images/prod-baklava.png', categoryId: desserts.id, rating: 4.7, reviewCount: 178 } }),
      db.product.create({ data: { name: 'Fresh Mint Lemonade', slug: 'fresh-mint-lemonade', description: 'Refreshing fresh lemonade with mint', longDescription: 'Our Fresh Mint Lemonade is the perfect refreshment for the warm Kuwait weather. Made with freshly squeezed lemons, fragrant mint leaves, and just the right amount of natural sweetness. We blend fresh mint directly into the lemonade for an intense, cooling flavor that invigorates your palate. Served ice cold with a garnish of fresh mint and a slice of lemon. It pairs wonderfully with any of our dishes and is especially refreshing alongside spicy grills. No artificial flavors or preservatives, just pure, natural refreshment.', price: 1.5, image: '/images/prod-lemonade.png', categoryId: beverages.id, rating: 4.5, reviewCount: 345 } }),
    ])

    const sampleOrders = await Promise.all([
      db.order.create({
        data: {
          orderNumber: 'MZ-DEMO001',
          userId: customer.id,
          status: 'delivered',
          total: 10.75,
          subtotal: 9.25,
          tax: 0.46,
          deliveryFee: 1.04,
          address: 'Block 12, Street 5, Salmiya',
          city: 'Salmiya',
          phone: '+965 9876 5432',
          paymentMethod: 'cash',
          paymentStatus: 'paid',
          items: {
            create: [
              { productId: products[0].id, name: 'Chicken Shawarma Plate', price: 3.5, quantity: 2, image: '/images/prod-shawarma-chicken.png' },
              { productId: products[5].id, name: 'Classic Hummus', price: 1.75, quantity: 1, image: '/images/prod-hummus.png' },
              { productId: products[14].id, name: 'Fresh Mint Lemonade', price: 1.5, quantity: 1, image: '/images/prod-lemonade.png' },
            ],
          },
        },
      }),
      db.order.create({
        data: {
          orderNumber: 'MZ-DEMO002',
          userId: customer.id,
          status: 'preparing',
          total: 15.5,
          subtotal: 13.5,
          tax: 0.68,
          deliveryFee: 1.32,
          address: 'Block 12, Street 5, Salmiya',
          city: 'Salmiya',
          phone: '+965 9876 5432',
          paymentMethod: 'card',
          paymentStatus: 'paid',
          items: {
            create: [
              { productId: products[9].id, name: 'Mixed Grill Platter', price: 8.5, quantity: 1, image: '/images/prod-mixed-grill.png' },
              { productId: products[13].id, name: 'Kunafa', price: 3.0, quantity: 1, image: '/images/prod-kunafa.png' },
              { productId: products[5].id, name: 'Classic Hummus', price: 1.75, quantity: 1, image: '/images/prod-hummus.png' },
            ],
          },
        },
      }),
    ])

    // Seed reviews for EVERY product with multiple reviews each
    const reviewerNames = [
      'Fatima Al-Ali', 'Mohammed Al-Sabah', 'Noor Al-Hamad', 'Yousef Al-Rashidi',
      'Layla Al-Otaibi', 'Omar Al-Mutairi', 'Sara Al-Fahad', 'Ali Al-Dosari',
      'Huda Al-Shammari', 'Khalid Al-Enezi', 'Maryam Al-Kandari', 'Tariq Al-Sayer'
    ]

    const reviewTemplates = [
      // Product 0: Chicken Shawarma Plate
      [
        { rating: 5, comment: 'Best chicken shawarma in Kuwait! The garlic sauce is incredible and the portion size is very generous. I order this at least twice a week.' },
        { rating: 4, comment: 'Very tasty shawarma, always fresh. Delivery was quick too. The only thing I would change is a bit more garlic sauce.' },
        { rating: 5, comment: 'Absolutely delicious! The chicken is perfectly seasoned and so tender. My whole family loves it.' },
      ],
      // Product 1: Beef Shawarma Wrap
      [
        { rating: 5, comment: 'This wrap is perfection! The beef is so flavorful and the tahini sauce complements it beautifully.' },
        { rating: 4, comment: 'Great wrap for a quick lunch. The portion is generous and the bread stays fresh even after delivery.' },
        { rating: 4, comment: 'Really good beef shawarma. The spices are authentic and remind me of home cooking.' },
      ],
      // Product 2: Shawarma Mixed Plate
      [
        { rating: 5, comment: 'Getting both chicken and beef in one plate is genius! Both are perfectly seasoned and the portion is huge.' },
        { rating: 5, comment: 'This is my go-to order. The mixed plate never disappoints. Great value for money too!' },
        { rating: 4, comment: 'Delicious combination! I love having the variety. The garlic sauce and tahini are both amazing.' },
      ],
      // Product 3: Beef Kebab Skewers
      [
        { rating: 4, comment: 'Good kebabs with nice smoky flavor. Would love a bit more spice though.' },
        { rating: 5, comment: 'The charcoal flavor really comes through. Juicy and tender, exactly how kebabs should be!' },
        { rating: 5, comment: 'Some of the best kebabs I have had in Kuwait. The saffron rice pairing is perfect.' },
      ],
      // Product 4: Lamb Kebab Plate
      [
        { rating: 5, comment: 'The lamb is so tender it melts in your mouth. The mint yogurt sauce is the perfect accompaniment.' },
        { rating: 5, comment: 'Premium quality lamb kebab. You can taste the difference. Worth every fils!' },
        { rating: 4, comment: 'Excellent lamb kebab with great seasoning. The rice is fluffy and fragrant.' },
      ],
      // Product 5: Classic Hummus
      [
        { rating: 5, comment: 'The hummus here is so creamy and authentic. Perfectly seasoned with just the right amount of olive oil.' },
        { rating: 5, comment: 'Best hummus in Kuwait, hands down! I always order extra pita because I cannot stop eating it.' },
        { rating: 4, comment: 'Smooth, creamy, and perfectly balanced. The olive oil on top is premium quality.' },
      ],
      // Product 6: Baba Ganoush
      [
        { rating: 5, comment: 'The smoky flavor is incredible! You can tell they actually char the eggplant over flame. So authentic.' },
        { rating: 4, comment: 'Creamy and delicious. The pomegranate seeds on top add a nice touch of freshness.' },
        { rating: 4, comment: 'Great baba ganoush! Very smoky and smooth. Pairs perfectly with their fresh pita.' },
      ],
      // Product 7: Falafel Plate
      [
        { rating: 5, comment: 'Crispy falafel with the best tahini sauce. A vegetarian delight! The herbs make it special.' },
        { rating: 4, comment: 'Really good falafel, crispy outside and fluffy inside. The salad is always fresh too.' },
        { rating: 5, comment: 'Even my meat-loving friends enjoy this falafel plate. That says a lot about how good it is!' },
      ],
      // Product 8: Falafel Wrap
      [
        { rating: 4, comment: 'Perfect for a quick lunch. The falafel stays crispy and the tahini sauce is delicious.' },
        { rating: 5, comment: 'Love this wrap! The fresh veggies and tahini make every bite amazing. Great value too.' },
        { rating: 4, comment: 'Solid falafel wrap. The bread is soft and the falafel is perfectly seasoned.' },
      ],
      // Product 9: Mixed Grill Platter
      [
        { rating: 5, comment: 'Mixed grill platter is a must-try! Every piece of meat was perfectly grilled and seasoned. Great for sharing.' },
        { rating: 5, comment: 'The best mixed grill I have ever ordered. Each meat has its own distinct flavor. Absolutely incredible.' },
        { rating: 5, comment: 'This platter is worth every fils. Perfect for family dinners. Everyone gets their favorite!' },
      ],
      // Product 10: Lamb Chops
      [
        { rating: 5, comment: 'Premium lamb chops that are perfectly grilled. The rosemary marinade is subtle and elegant.' },
        { rating: 5, comment: 'Melt-in-your-mouth lamb chops! The mint yogurt sauce pairs perfectly. A must-order!' },
        { rating: 4, comment: 'Excellent quality lamb. Grilled to perfection. Will definitely order again.' },
      ],
      // Product 11: Chicken Tikka
      [
        { rating: 5, comment: 'The saffron marinade is incredible! So flavorful and juicy. Best chicken tikka in town.' },
        { rating: 4, comment: 'Great chicken tikka with nice char. The mint chutney is a perfect complement.' },
        { rating: 5, comment: 'Love the smoky flavor and the spices. The chicken is always tender and never dry.' },
      ],
      // Product 12: Arabic Bread
      [
        { rating: 5, comment: 'Always fresh and warm! You can taste the difference from store-bought bread.' },
        { rating: 4, comment: 'Soft and pillowy, just how Arabic bread should be. Perfect with hummus.' },
        { rating: 4, comment: 'Freshly baked and delivered warm. Makes such a difference to the meal.' },
      ],
      // Product 13: Kunafa
      [
        { rating: 5, comment: 'The kunafa is out of this world! Perfectly crispy on the outside and gooey cheese inside. My favorite dessert.' },
        { rating: 5, comment: 'Best kunafa in Kuwait! The cheese is so stretchy and the syrup is perfectly balanced. Not too sweet!' },
        { rating: 5, comment: 'I have tried kunafa at many places but this one is special. The rose water aroma is divine.' },
      ],
      // Product 14: Baklava Assorted
      [
        { rating: 5, comment: 'Each piece is a work of art. The pistachio filling is generous and the phyllo is perfectly crispy.' },
        { rating: 4, comment: 'Excellent assortment of baklava. Great for gifting or treating yourself.' },
        { rating: 5, comment: 'Premium quality baklava with real pistachios. The honey and rose water syrup is divine.' },
      ],
      // Product 15: Fresh Mint Lemonade
      [
        { rating: 4, comment: 'Refreshing mint lemonade. Perfect for the hot Kuwait weather. Not too sweet, not too sour.' },
        { rating: 5, comment: 'The best lemonade I have had! You can taste the real mint. So refreshing on a hot day.' },
        { rating: 4, comment: 'Great balance of lemon and mint. I order this with every meal now!' },
      ],
    ]

    const reviewData: { productId: string; userId: string | null; userName: string; rating: number; comment: string }[] = []

    products.forEach((product, productIndex) => {
      const templates = reviewTemplates[productIndex] || reviewTemplates[0]
      templates.forEach((template, reviewIndex) => {
        const nameIndex = (productIndex * 3 + reviewIndex) % reviewerNames.length
        // Alternate between using a user ID and null (guest review)
        const useUserId = reviewIndex === 0 && (productIndex % 2 === 0)
        reviewData.push({
          productId: product.id,
          userId: useUserId ? customer.id : null,
          userName: reviewerNames[nameIndex],
          rating: template.rating,
          comment: template.comment,
        })
      })
    })

    await Promise.all(
      reviewData.map((r) =>
        db.review.create({ data: r })
      )
    )

    return NextResponse.json({
      message: 'Database seeded successfully',
      admin: { email: 'admin@mazaya.kw', password: 'admin123' },
      customer: { email: 'ahmed@example.com', password: 'customer123' },
      categories: categories.length,
      products: products.length,
      orders: sampleOrders.length,
    })
  } catch (error) {
    console.error('Error seeding database:', error)
    return NextResponse.json({ error: 'Failed to seed database' }, { status: 500 })
  }
}
