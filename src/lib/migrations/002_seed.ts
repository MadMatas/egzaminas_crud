import db, { close } from "../db";

export async function up() {
  // ── Categories ──────────────────────────────────────────────────────────────
  await db`INSERT OR IGNORE INTO categories (name, description) VALUES
    ('Mėsa',  'Mėsos patiekalai'),
    ('Vegetariška',     'Vegetariniai patiekalai'),
    ('Sriubos',        'Įvairios sriubos'),
    ('Turkiški',    'Turkiški patiekalai'),
    ('Tradiciniai',       'Tradiciniai patiekalai'),
    ('Kita',        'Nekategorizuoti patiekalai')`;

  // ── Users (passwords are bcrypt of "password123") ───────────────────────────
  const hash = "$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi";

  await db`INSERT OR IGNORE INTO users (username, email, password_hash, is_admin) VALUES
    ('admin',  'admin@example.com',  ${hash}, 1),
    ('marius', 'marius@example.com', ${hash}, 0),
    ('egle',   'egle@example.com',   ${hash}, 0),
    ('tomas',  'tomas@example.com',  ${hash}, 0),
    ('laura',  'laura@example.com',  ${hash}, 0),
    ('rokas',  'rokas@example.com',  ${hash}, 0)`;

  // ── Posts ───────────────────────────────────────────────────────────────────
  // category ids: Electronics=1, Clothing=2, Books=3, Furniture=4, Sports=5, Other=6
  // user ids:     admin=1, marius=2, egle=3, tomas=4, laura=5, rokas=6
  await db`INSERT OR IGNORE INTO posts
    (user_id, category_id, title, description, price, image_url, is_active) VALUES
    (2, 2, 'Vegetariški paplotėliai',
      'Kvapą užgožiantis vegetariškas patiekalas.',
      12.5,   'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQl97uM5QH0g_7r7o_RJHgIjbPHCi5-xWhIZDcER0DliQ&s=10', 1),
    (3, 4, 'Turkiškas kebabas',
      'Geriausias doner kebabas pasaulyje.',
      10,  'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTYfd08hdrNmS3yupzKBENPEY66YtmKq0mSLGQ0fO7RfHKXg61zv3k0P5d0&s=10', 1),
    (4, 1, 'BBQ šonkauliai',
      'Saldžiarūkščiai BBQ šonkauliukai.',
      16.99,  'https://www.daringgourmet.com/wp-content/uploads/2024/04/Barbecue-Ribs-Recipe-7.jpg', 1),
    (5, 4, 'Lahmacun',
      'Būtina paragauti.',
      8.50, 'https://www.andy-cooks.com/cdn/shop/articles/20230925162520-andy-20cooks-20-20lahmacun.jpg?v=1695663292', 1),
    (6, 3, 'Čili sriuba',
      'Jautienos čili sriuba',
      8,    'https://irepo.primecp.com/2015/07/227579/Chili-Beef-Soup_ExtraLarge1000_ID-1081118.jpg?v=1081118', 1);
`;

  // ── Favorites ───────────────────────────────────────────────────────────────
  await db`INSERT OR IGNORE INTO favorites (user_id, post_id) VALUES
    (2, 3),
    (2, 7),
    (3, 6),
    (3, 11),
    (4, 1),
    (5, 6),
    (5, 11),
    (6, 3),
    (6, 4),
    (1, 12)`;

  // ── Comments ─────────────────────────────────────────────────────────────────
  await db`INSERT OR IGNORE INTO comments (post_id, user_id, content, is_removed) VALUES
    -- Canon EOS 90D (post 3)
    (3, 3, 'Užsisakau',           0),
    (3, 6, 'Užsisakau',                                  0),
    (3, 1, 'Užsisakau',                                              1),
    (3, 4, 'Užsisakau.',               0),

    -- Standing Desk (post 2)
    (2, 2, 'Užsisakau',                   0),
    (2, 3, 'Užsisakau.',               0),

    -- Vintage Leather Jacket (post 1)
    (1, 4, 'Užsisakau',                                         0),
    (1, 2, 'Užsisakau.',                                             0),

    -- Road Bike (post 6)
    (6, 5, 'Užsisakau',                               0),
    (6, 2, 'Užsisakau',                           0),
    (6, 6, 'Užsisakau',                                             0),

    -- Sony Headphones (post 7)
    (7, 6, 'Užsisakau',                                  0),
    (7, 3, 'Užsisakau',           0),

    -- Free sofa (post 4)
    (4, 2, 'Užsisakau',                                  0),
    (4, 6, 'Užsisakau',                                           0),
    (4, 5, 'Užsisakau',              0),

    -- Moving boxes (post 12)
    (12, 4, 'Užsisakau',               0),
    (12, 1, 'Užsisakau',                                  0)`;
}

if (import.meta.main) {
  (async () => {
    try {
      await up();
      console.log("Migration 002 (seed) completed");
    } catch (err) {
      console.error("Seed migration failed", err);
      throw err;
    } finally {
      try {
        close();
      } catch (e) {
        // ignore
      }
    }
  })();
}

export default up;
