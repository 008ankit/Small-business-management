import Setting from "../models/Setting.js";

export const getSettings = async (req, res) => {
  try {
    let settings = await Setting.findOne({
      user: req.user._id,
    });

    if (!settings) {
      settings = await Setting.create({
        user: req.user._id,
        businessName: "My Business",
      });
    }

    res.status(200).json({
      success: true,
      data: settings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateSettings = async (req, res) => {
  try {
    const {
      businessName,
      ownerName,
      phone,
      email,
      address,
      gstin,
      lowStockThreshold,
    } = req.body;

    const settings = await Setting.findOneAndUpdate(
      { user: req.user._id },
      {
        $set: {
          businessName,
          ownerName,
          phone,
          email,
          address,
          gstin,
          lowStockThreshold,
        },
        $setOnInsert: {
          user: req.user._id,
        },
      },
      {
        returnDocument: "after",
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    );

    res.status(200).json({
      success: true,
      message: "Settings updated successfully",
      data: settings,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};
