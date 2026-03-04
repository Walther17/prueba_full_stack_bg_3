namespace WEBAPP_WALTHER_OLIVO_3.Models
{
    public class Post
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public string UserName { get; set; }
        public string Title { get; set; }
        public string Body{ get; set; }
    }
    public class User
    {
        public int Id { get; set; }
        public string name { get; set; }
    }

    public class PagedCollection<T>
    {
        public List<T> Data { get; set; }
        public int TotalRecords { get; set; }
        public int Page { get; set; }
        public int Size { get; set; }
    }
}

