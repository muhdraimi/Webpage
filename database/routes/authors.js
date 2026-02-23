const express = require("express");
const router = express.Router();



router.get("/authorshomepage", (req, res, next) => {
    const { username, author_id } = req.query;

    const queryDraft = "SELECT draft_articles.*, authors.author_name FROM draft_articles INNER JOIN authors ON authors.author_id = draft_articles.author_id WHERE draft_articles.author_id = ?;";
    const queryPublished = "SELECT articles.*, authors.author_name FROM articles INNER JOIN authors ON authors.author_id = articles.author_id WHERE articles.deleted = 0 AND articles.author_id = ?;"; 
    
    const query_parameters = [author_id];
    
    let draftArticles, publishedArticles;

    global.db.all(queryDraft, query_parameters, (err, rowsDraft) => {
        if (err) {
            return next(err); 
        } else {
            draftArticles = rowsDraft;
            checkRender();
        }
    });

    global.db.all(queryPublished, query_parameters, (err, rowsPublished) => {
        if (err) {
            return next(err); 
        } else {
            publishedArticles = rowsPublished;
            checkRender();
        }
    });

    function checkRender() {
        if (draftArticles !== undefined && publishedArticles !== undefined) {
            res.render('authors/authorshomepage', {
                username: username,
                author_id: author_id,
                draft_articles: draftArticles,
                published_articles: publishedArticles
            });
        }
    }
});
    

        // Execute the second query for published articles
        

router.get("/createdraft", (req, res) => {
    res.render("authors/createdraft");
});

router.post("/createdraft", (req, res, next) => {
    const { draft_name, entry,author_id} = req.body;
    const query = "INSERT INTO draft_articles (draft_name, entry, time_created, author_id) VALUES (?, ?, datetime('now', '+8 hours'),?);";
    const query_parameters = [draft_name, entry, author_id];

    global.db.run(query, query_parameters, function (err) {
        if (err) {
            next(err);
        } else {
            res.send(`
                <p>New data inserted @ id ${this.lastID}!</p>
                <p>Redirecting to home page in <span id="countdown">3</span> seconds...</p>
                <script>
                    let countdown = 3;
                    const countdownElement = document.getElementById('countdown');
                    const interval = setInterval(() => {
                        countdown--;
                        countdownElement.textContent = countdown;
                        if (countdown <= 0) {
                            clearInterval(interval);
                            window.location.href = '/authors/authorshomepage?author_id=${author_id}';
                        }
                    }, 1000);
                </script>
            `);
        }
    });
});

router.post("/publisharticle", (req, res, next) => {
    
    const draft_name = req.body.draft_name;
    const entry = req.body.entry;
    const draft_id = req.body.draft_id;
    const author_id = req.body.author_id;
    const username = req.body.username;

    const insertQuery = "INSERT INTO articles (article_name, entry, deleted , date_modified, author_id) VALUES (?, ?, 0, datetime('now', '+8 hours'),?)";
    const insertParams = [draft_name, entry, author_id];

    // Second query: Delete from draft_articles
    const deleteQuery = "DELETE FROM draft_articles WHERE draft_id = ?";
    const deleteParams = [draft_id];

    // Execute the insert query
    global.db.run(insertQuery, insertParams, function (err) {
        if (err) {
            next(err); // Pass errors to the error handler
        } else {
            // Successful insert response
            // Execute the delete query after successful insert
            global.db.run(deleteQuery, deleteParams, function (err) {
                if (err) {
                    next(err); // Pass errors to the error handler
                } else {
                    // Successful delete response
                    res.send(`
                        <p>Article published successfully!</p>
                        <p>Redirecting to home page in <span id="countdown">3</span> seconds...</p>
                        <script>
                            let countdown = 3;
                            const countdownElement = document.getElementById('countdown');
                            const interval = setInterval(() => {
                                countdown--;
                                countdownElement.textContent = countdown;
                                if (countdown <= 0) {
                                    clearInterval(interval);
                                    window.location.href = '/authors/authorshomepage?username=${username}&author_id=${author_id}';
                                }
                            }, 1000);
                        </script>
                    `);
                }
            });
        }
    });
});

router.post("/deletearticle", (req, res, next) => {
    
    const articles_id = req.body.articles_id;
    const author_id = req.body.author_id
    // Second query: Delete from draft_articles
    const deleteQuery = "UPDATE articles SET deleted = 1 WHERE articles_id = ?";
    const deleteParams = [articles_id];

    // Execute the insert query
    global.db.run(deleteQuery, deleteParams, function (err) {
        if (err) {
            next(err);
        } else {
            res.send(`
                <p>Data deleted!</p>
                <p>Redirecting to home page in <span id="countdown">3</span> seconds...</p>
                <script>
                    let countdown = 3;
                    const countdownElement = document.getElementById('countdown');
                    const interval = setInterval(() => {
                        countdown--;
                        countdownElement.textContent = countdown;
                        if (countdown <= 0) {
                            clearInterval(interval);
                            window.location.href = '/authors/authorshomepage?author_id=${author_id}';
                        }
                    }, 1000);
                </script>
            `);
        }
    });
});

router.get("/editarticle", (req, res, next) => {
    const queryDraft = "SELECT * FROM draft_articles WHERE draft_id = ?";
    const draft_id = req.query.draft_id; // Assuming id is passed as a query parameter
    const draftParams = [draft_id];

    global.db.get(queryDraft, draftParams, (err, row) => {
        if (err) {
            next(err); // Pass errors to the error handler middleware
            return;
        }

        if (!row) {
            res.status(404).send('Draft article not found');
            return;
        }

        res.render("authors/editarticle", { draft_articles: row });
    });
});

router.post("/saveeditarticle", (req, res, next) => {
    // const queryDraft = "SELECT draft_articles.*, authors.author_name FROM draft_articles INNER JOIN authors ON authors.author_id = draft_articles.author_id;";
    // const articles_id = req.body.articles_id;
    // Second query: Delete from draft_articles
    const updateQuery = "UPDATE draft_articles SET draft_name = ? , entry = ?, date_modified = datetime('now', '+8 hours') WHERE draft_id = ?";

    const draft_name = req.body.draft_name;
    const entry = req.body.entry;
    const draft_id = req.body.draft_id;
    const author_id = req.body.author_id;

    
    const updateParams = [draft_name,entry,draft_id];

    // Execute the insert query
    global.db.run(updateQuery, updateParams, function (err) {
        if (err) {
            next(err);
        } else {
            res.send(`
                <p>Data Updated!</p>
                <p>Redirecting to home page in <span id="countdown">3</span> seconds...</p>
                <script>
                    let countdown = 3;
                    const countdownElement = document.getElementById('countdown');
                    const interval = setInterval(() => {
                        countdown--;
                        countdownElement.textContent = countdown;
                        if (countdown <= 0) {
                            clearInterval(interval);
                            window.location.href = '/authors/authorshomepage?author_id=${author_id}';
                        }
                    }, 1000);
                </script>
            `);
        }
    });
});

router.get("/recentlydeleted", (req, res, next) => {
    const { username, author_id } = req.query;

     const queryPublished = "SELECT articles.*, authors.author_name FROM articles INNER JOIN authors ON authors.author_id = articles.author_id WHERE articles.deleted = 1 AND articles.author_id = ?;"; 

    const query_parameters = [author_id];

    let publishedArticles;

    global.db.all(queryPublished, query_parameters, (err, rowsPublished) => {
        if (err) {
            return next(err); 
        } else {
            publishedArticles = rowsPublished;
            checkRender();
        }
    });

    function checkRender() {
        if (publishedArticles !== undefined) {
            res.render('authors/recentlydeleted', {
                username: username,
                author_id: author_id,
                published_articles: publishedArticles
            });
        }
    }
});

router.post("/restorearticle", (req, res, next) => {
    
    const articles_id = req.body.articles_id;
    const author_id = req.body.author_id
    // Second query: Delete from draft_articles
    const deleteQuery = "UPDATE articles SET deleted = 0 WHERE articles_id = ?";
    const deleteParams = [articles_id];

    // Execute the insert query
    global.db.run(deleteQuery, deleteParams, function (err) {
        if (err) {
            next(err);
        } else {
            res.send(`
                <p>Data Restored!</p>
                <p>Redirecting to home page in <span id="countdown">3</span> seconds...</p>
                <script>
                    let countdown = 3;
                    const countdownElement = document.getElementById('countdown');
                    const interval = setInterval(() => {
                        countdown--;
                        countdownElement.textContent = countdown;
                        if (countdown <= 0) {
                            clearInterval(interval);
                            window.location.href = '/authors/authorshomepage?author_id=${author_id}';
                        }
                    }, 1000);
                </script>
            `);
        }
    });
});

module.exports = router;