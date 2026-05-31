export const history = async (req, res) => {
    const queryObj = req.query;
    const { keyword } = queryObj;
    if (!keyword || keyword.length === 0) {
        res.render("pages/history");
    }
};
//# sourceMappingURL=history.js.map