import mongoose from "mongoose";

const plantSchema = new mongoose.Schema({
    plantId:{
        type:mongoose.Schema.Types.ObjectId,
        required:true,
        ref:'item',
    },
    plantWithPots:[
        {
            size:{
                type:String,
                enum:['Small','Medium', 'Large'],
                required:true
            },
            potsList:[
                {
                    pots:{
                        type:mongoose.Schema.Types.ObjectId,
                        ref:'item',
                        required:true
                    },
                    availbleColor:[
                        {
                            color:{
                                type:String,
                                required:true
                            },
                            imagesWithPlant:{
                                type:String,
                                required:true
                            }
                        }
                    ]
                }
            ]
        }
    ],
    createdBy:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"employe"
    },
    updatedBy:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"employe"
    }
},{timestamps:true});

const plantModel = mongoose.model('Plant', plantSchema);
export default plantModel;