import unittest
from readme import extract


class MetadataTests(unittest.TestCase):
    def test_overview_and_badges(self):
        result=extract("""# Sample
[![Build](https://img.shields.io/badge/test)](https://example.com)
[Live demo](https://example.com)
## Overview
A **fast** way to plan trips with [friends](https://example.com).
## Tech Stack
- Frontend: React, TypeScript
- Backend: Node.js, PostgreSQL
## Roadmap
Add Redis.
""")
        self.assertEqual(result["intro"],"A fast way to plan trips with friends.")
        self.assertEqual(result["tags"],["React","TypeScript","Node.js","PostgreSQL"])

    def test_priority(self):
        result=extract("# Tool\n\nA helper for converting files from Python projects.\n\n**Built with:** Rust, Tauri, SQLite")
        self.assertEqual(result["tags"],["Rust","Tauri","SQLite"])

    def test_architecture(self):
        result=extract("# Art\n\nGrow a botanical illustration from your words.\n\n## Architecture\nUses Canvas 2D or SVG. IndexedDB stores drafts.")
        self.assertEqual(result["tags"],["Canvas 2D","SVG","IndexedDB"])

    def test_stack_table(self):
        result=extract("## Tech Stack\n\n| Layer | Technology |\n|---|---|\n| Frontend | Vue.js |\n| Backend | FastAPI |")
        self.assertEqual(result["tags"],["Vue.js","FastAPI"])

    def test_noise(self):
        result=extract("# Site\n\n<!-- Python -->\n\n## Colors\n| Velvet Ruby | Azure Mist |\n\n```sh\nnpm install react\n```")
        self.assertEqual(result,dict(intro="",detail="",tags=[]))

    def test_limits(self):
        result=extract("An interactive gallery for drawing names, alongside "+"many features "*50)
        self.assertEqual(result["intro"],"An interactive gallery for drawing names.")
        self.assertLessEqual(len(result["detail"]),440)

    def test_features(self):
        result=extract("A tool for creating digital greeting cards.\n\n## Features\n- Export your greeting as a PDF file.")
        self.assertIn("Export",result["detail"])


if __name__=="__main__":
    unittest.main()
