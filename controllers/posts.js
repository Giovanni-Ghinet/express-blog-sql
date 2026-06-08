import db from '../db.js';

async function index(request, response, next) {
    const { tag, title } = request.query;

    try {
        let sql = `SELECT p.id, p.slug, p.title, p.content, p.image, GROUP_CONCAT(t.name) AS tags
                   FROM posts p
                   LEFT JOIN posts_tags pt ON p.id = pt.post_id
                   LEFT JOIN tags t ON t.id = pt.tag_id`;
        const params = [];

        if (title) {
            sql += ' WHERE p.title LIKE ?';
            params.push(`%${title}%`);
        }

        if (tag) {
            sql += title ? ' AND t.name = ?' : ' WHERE t.name = ?';
            params.push(tag);
        }

        sql += ' GROUP BY p.id';

        const [rows] = await db.query(sql, params);

        const results = rows.map(r => ({
            id: r.id,
            slug: r.slug,
            title: r.title,
            content: r.content,
            image: r.image,
            tags: r.tags ? r.tags.split(',') : []
        }));

        response.status(200).json(results);
    } catch (err) {
        next(err);
    }
}

function update(request, response) {
    const { slug } = request.params;
    const { title, content, image, tags } = request.body;

    const postIndex = posts.findIndex(post => post.slug === slug);

    if (postIndex === -1) {
        return response.status(404).json({
            error: 'Post non trovato',
            results: null
        });
    }

    
    const newSlug = title.toLowerCase().replaceAll(' ', '-').replace(/[^\w-]+/g, '');

    const updatedPost = { 
        ...posts[postIndex], 
        title, 
        content, 
        image, 
        tags, 
        slug: newSlug 
    };
    posts[postIndex] = updatedPost;

    console.log('Post aggiornato con successo:', updatedPost);
    response.json(updatedPost);
}

async function destroy(request, response, next) {
    const { slug } = request.params;

    try {
        const [rows] = await db.query('SELECT id FROM posts WHERE slug = ?', [slug]);

        if (!rows || rows.length === 0) {
            return response.status(404).json({ error: 'Post non trovato', results: null });
        }

        const postId = rows[0].id;

        await db.query('DELETE FROM posts_tags WHERE post_id = ?', [postId]);
        await db.query('DELETE FROM posts WHERE id = ?', [postId]);

        console.log('Post rimosso con successo. id:', postId);
        response.sendStatus(204);
    } catch (err) {
        next(err);
    }
}

async function show(request, response, next) {
    const { slug } = request.params;

    try {
        const sql = `SELECT p.id, p.slug, p.title, p.content, p.image, GROUP_CONCAT(t.name) AS tags
                     FROM posts p
                     LEFT JOIN posts_tags pt ON p.id = pt.post_id
                     LEFT JOIN tags t ON t.id = pt.tag_id
                     WHERE p.slug = ?
                     GROUP BY p.id`;

        const [rows] = await db.query(sql, [slug]);

        if (!rows || rows.length === 0) {
            return response.status(404).json({ error: 'Post non trovato tramite slug', results: null });
        }

        const r = rows[0];
        const result = {
            id: r.id,
            slug: r.slug,
            title: r.title,
            content: r.content,
            image: r.image,
            tags: r.tags ? r.tags.split(',') : []
        };

        response.status(200).json({ error: null, results: result });
    } catch (err) {
        next(err);
    }

}

function create(request, response) {
    console.log('Dati in arrivo nel body:', request.body);
    const { title, content, image, tags } = request.body;

    
    const newId = posts.length > 0 ? posts[posts.length - 1].id + 1 : 1;
    const slug = title.toLowerCase().replaceAll(' ', '-').replace(/[^\w-]+/g, '');

    const newPost = {
        id: newId,
        slug,
        title,
        content,
        image: image || '/imgs/posts/placeholder.jpeg',
        tags
    };

    posts.push(newPost);

    response.status(201).json(newPost);
}

export {
    index,
    show,
    create,
    update,
    destroy
};