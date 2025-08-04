
import type { Config } from "@measured/puck";

type Props = {
  HeadingBlock: { title: string };
};

export const config: Config = {
  root: {
    fields: {
      title: {
        type: "text",
      },
      linkPlacement: {
        type: "select",
        label: "Link Placement",
        options: [
          { label: "None", value: "none" },
          { label: "Header", value: "header" },
          { label: "Footer", value: "footer" },
        ],
      },
      Language: {
        type: "select",
        label: "language",
        options: [
          { label: "None", value: "none" },
          { label: "En", value: "en" },
          { label: "Ar", value: "ar" },
        ],
      }
    },
  },
  components: {
    HeadingBlock: {
      fields: {
        title: { type: "text" },
      },
      defaultProps: {
        title: "Heading",
      },
      render: ({ title }) => (
        <div style={{ padding: 64 }}>
          <h1>{title}</h1>
        </div>
      ),
    },
    
  },
};
