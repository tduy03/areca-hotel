using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Areca.Entities.DTO.Response
{
    public class NewsComment
    {
        public string Id { get; set; } = "";

        public string Name { get; set; } = "";

        public string? Email { get; set; }

        public string Comment { get; set; } = "";

        public string Date { get; set; } = "";
    }
}
