
const express = require("express");
const router = express.Router();


router.get("/usershomepage", (req, res) => {
    const queryPublished = "SELECT articles.*, authors.author_name FROM articles INNER JOIN authors ON authors.author_id = articles.author_id WHERE articles.deleted = 0;"; // Example query to fetch draft articles

    let publishedArticles;
    // Execute the query and render the EJS template with the results

    // Execute the second query for published articles
    global.db.all(queryPublished, (err, rowsPublished) => {
        if (err) {
            next(err); // Send the error on to the error handler
        } else {
            publishedArticles = rowsPublished; // Store results in a variable
            res.render('users/usershomepage', {  
                published_articles: publishedArticles 
            }); // Check if both queries have finished before rendering
        }
    });

    // Function to render the page once both queries have completed
});




router.get("/homepage", (req, res) => {
    res.render("homepage.ejs");
});

// POST route to handle login
router.get('/login', (req, res) => {
    res.render('login'); // Assuming you have a login.ejs file in your views directory
});

// POST route to handle login
router.post('/login', (req, res) => {
    const { user_name, pass_word } = req.body; // Destructure username and password from req.body
    
        const query = "SELECT * FROM accounts WHERE user_name = ?";
        
        global.db.get(query, [user_name], (err, row) => {
            if (err) {
                next(err); // Send the error to the error handler middleware
                return;
            }
            
            if (!row) {
                res.status(401).send(`
                    <p>Login Unsuccessful!</p>
                        <p>Redirecting to Login page in <span id="countdown">3</span> seconds...</p>
                        <script>
                            let countdown = 3;
                            const countdownElement = document.getElementById('countdown');
                            const interval = setInterval(() => {
                                countdown--;
                                countdownElement.textContent = countdown;
                                if (countdown <= 0) {
                                    clearInterval(interval);
                                    window.location.href = '/users/login';
                                }
                            }, 1000);
                        </script>`);
                return;
            }
            
           
                
                if (pass_word == row.pass_word && user_name == row.user_name) {
                    res.send(`
                        <p>Login Successful!</p>
                        <p>Redirecting to home page in <span id="countdown">3</span> seconds...</p>
                        <script>
                            let countdown = 3;
                            const countdownElement = document.getElementById('countdown');
                            const interval = setInterval(() => {
                                countdown--;
                                countdownElement.textContent = countdown;
                                if (countdown <= 0) {
                                    clearInterval(interval);
                                    window.location.href = '/authors/authorshomepage?username=${user_name}&author_id=${row.author_id}';
                                }
                            }, 1000);
                        </script>
                    `);
                } else {
                    res.status(401).send("Username or password incorrect");
                }
             });
});


router.get('/comments', (req, res) => {
    const { username, author_id,article_name,entry } = req.query;

    const queryPublished = "SELECT articles.*, authors.author_name FROM articles INNER JOIN authors ON authors.author_id = articles.author_id WHERE articles.deleted = 0 AND articles.author_id = ?;"; 
    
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
            res.render('users/comments', {
                username: username,
                author_id: author_id,
                article_name : article_name,
                entry : entry,
                published_articles: publishedArticles
            });
        }
    } // Assuming you have a login.ejs file in your views directory
});



module.exports = router;
