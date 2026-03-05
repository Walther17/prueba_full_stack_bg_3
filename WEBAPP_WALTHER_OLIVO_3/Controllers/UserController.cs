using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using WEBAPP_WALTHER_OLIVO_3.Models;

namespace WEBAPP_WALTHER_OLIVO_3.Controllers
{
    public class UserController : Controller
    {
        public readonly HttpClient _httClient;
        public readonly string _urlUsers;
        public readonly string _urlPosts;
        private static List<Post> _post = new List<Post>();
        private static List<int> _postDeletedIds = new();

        public UserController(HttpClient httpClient, IConfiguration configuration)
        {
            _httClient = httpClient;
            _urlUsers = configuration["MyApiSettings:UrlUsers"];
            _urlPosts = configuration["MyApiSettings:UrlPosts"];
        }

        [HttpGet("")]
        public IActionResult Index()
        {
            return View();
        }

        [HttpDelete("api/post/delete/{id}")]
        public IActionResult Delete(int id)
        {
            // Si existe en locales, lo quitamos
            _post.RemoveAll(u => u.Id == id);

            // Marcamos como eliminado (para los de API)
            if (!_postDeletedIds.Contains(id))
                _postDeletedIds.Add(id);

            return Ok(new { message = "Post eliminado correctamente!" });
        }

        [HttpGet("api/post")]
        public async Task<ActionResult<List<Post>>> Get(string? search)
        {
            Task<HttpResponseMessage> taskPosts = _httClient.GetAsync(_urlPosts);
            Task<HttpResponseMessage> taskUsers = _httClient.GetAsync(_urlUsers);

            await Task.WhenAll(taskPosts, taskUsers);

            HttpResponseMessage responsePosts = await taskPosts;
            HttpResponseMessage responseUsers = await taskUsers;

            if (!responsePosts.IsSuccessStatusCode || !responseUsers.IsSuccessStatusCode)
            {
                return BadRequest("Error al obtener datos de los servicios externos.");
            }

            List<Post>? posts = await responsePosts.Content.ReadFromJsonAsync<List<Post>>();
            List<User>? users = await responseUsers.Content.ReadFromJsonAsync<List<User>>();

            if (posts == null || users == null)
            {
                return NotFound("No se pudo procesar la información de los servicios.");
            }

            List<Post> postsConNombre = posts.Join(
                users,
                (Post post) => post.UserId,
                (User user) => user.Id,
                (Post post, User user) =>
                {
                    post.UserName = user.name;
                    return post;
                })
                .Where(x => !_postDeletedIds.Contains(x.Id))
                               .ToList();
            
            if (!string.IsNullOrEmpty(search))
            {
                postsConNombre
                 .Where(x =>
                    x.Title.Contains(search, StringComparison.OrdinalIgnoreCase)
                ).
                ToList();
            }

            return Ok(postsConNombre);
        }

        [HttpGet("api/user")]
        public async Task<ActionResult<List<User>>> GetUser()
        {
            HttpResponseMessage response = await _httClient.GetAsync(_urlUsers);
            if (!response.IsSuccessStatusCode)
            {
                return StatusCode((int)response.StatusCode);
            }
            List<User> result = await response.Content.ReadFromJsonAsync<List<User>>();
            return Ok(result);
        }

        [HttpGet("api/user")]
        public async Task<ActionResult<List<User>>> GetById()
        {
            HttpResponseMessage response = await _httClient.GetAsync(_urlUsers);
            if (!response.IsSuccessStatusCode)
            {
                return StatusCode((int)response.StatusCode);
            }

            List<User> result = await response.Content.ReadFromJsonAsync<List<User>>();
            List<User> users = result.Where(x => x.Id > 0 = x.Id )
            return Ok(result);
        }
    }
}
