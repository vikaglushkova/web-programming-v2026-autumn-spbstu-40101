import {
  BlogPost,
  groupPostsByTag,
  getUniqueTags,
  getPostsByCommentCount,
  getPostsByTag,
  getAllCommentAuthors,
} from './model.js';

const STORAGE_KEY = 'blog_posts';
let posts = [];

function loadPosts() {
  const data = localStorage.getItem(STORAGE_KEY);
  if (data) {
    const parsed = JSON.parse(data);
    posts = parsed.map((p) => new BlogPost(p.id, p.title, p.tags, p.comments));
  } else {
    posts = [
      new BlogPost(
        1,
        'Первый пост',
        ['js', 'web'],
        [{author: 'Анна', text: 'Отличный пост!'}],
      ),
      new BlogPost(2, 'Второй пост', ['css'], []),
    ];
    savePosts();
  }
}

function savePosts() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
}

function renderPosts() {
  const list = document.querySelector('[data-testid="entity-list"]');
  list.innerHTML = '';

  posts.forEach((post) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.setAttribute('data-testid', 'entity-card');

    card.innerHTML = `
      <h2>${post.title}</h2>
      <div class="tags">
        ${post.tags
          .map(
            (tag) => `
          <span class="tag">
            ${tag}
            <button class="delete-tag" data-tag="${tag}">x</button>
          </span>
        `,
          )
          .join('')}
      </div>
      <div class="comments">
        ${post.comments
          .map((c) => `<p><b>${c.author}:</b> ${c.text}</p>`)
          .join('')}
        <p>Комментариев: ${post.commentCount}</p>
      </div>
      <form class="comment-form">
        <input type="text" name="author" placeholder="Автор" required />
        <input type="text" name="text" placeholder="Комментарий" required />
        <button type="submit">Добавить комментарий</button>
      </form>
      <button class="delete" data-testid="delete-entity">Удалить пост</button>
    `;

    // Удаление поста
    card.querySelector('.delete').addEventListener('click', () => {
      setTimeout(() => {
        posts = posts.filter((p) => p.id !== post.id);
        savePosts();
        renderPosts();
      }, 300);
    });

    // Добавление комментария
    card.querySelector('.comment-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const author = e.target.author.value;
      const text = e.target.text.value;
      setTimeout(() => {
        post.addComment({author, text});
        savePosts();
        renderPosts();
      }, 300);
    });

    // Удаление тега
    card.querySelectorAll('.delete-tag').forEach((btn) => {
      btn.addEventListener('click', () => {
        setTimeout(() => {
          post.removeTag(btn.dataset.tag);
          savePosts();
          renderPosts();
        }, 300);
      });
    });

    list.appendChild(card);
  });
}

// Добавление нового поста
document
  .querySelector('[data-testid="entity-form"]')
  .addEventListener('submit', (e) => {
    e.preventDefault();
    const title = e.target.title.value;
    const newId =
      posts.length > 0 ? Math.max(...posts.map((p) => p.id)) + 1 : 1;

    setTimeout(() => {
      posts.push(new BlogPost(newId, title, [], []));
      savePosts();
      renderPosts();
      e.target.reset();
    }, 300);
  });

// Инициализация
loadPosts();
renderPosts();
